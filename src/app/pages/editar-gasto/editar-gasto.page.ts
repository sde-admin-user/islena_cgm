import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { GastoConAnticipo } from 'src/app/models/gastoConAnticipo';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';
import { AdjuntosProcesosService } from 'src/app/services/adjuntos-procesos.service';
import { CentrosDeCostosPage } from '../centros-de-costos/centros-de-costos.page';
import { environment } from 'src/environments/environment';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { ComentariosPage } from '../comentarios/comentarios.page';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';

@Component({
  selector: 'app-editar-gasto',
  templateUrl: './editar-gasto.page.html',
  styleUrls: ['./editar-gasto.page.scss'],
})
export class EditarGastoPage implements OnInit {
  @Input() nuevoGasto: GastoConAnticipo;
  montoAnterior = 0;
  readonly = true;
  tiposGastos: any[] = [];
  proveedores: any[] = [];
  limiteGeneral = 0;
  porcentajeTolerancia = 0;

  listaDeLimites: any[] = [];
  adjuntos: any[] = [];

  centrosDeCostos: any[] = [];
  mostrarCentros = true;
  proveedor: any = null;
  comentarios: any[] = [];
  tiempo: any = null;
  estado = null;
  constructor(
    public modalCtrl: ModalController,
    public gastosConAnticipoService: GastosConAnticipoService,
    public changeDetector: ChangeDetectorRef,
    public alertasService: AlertasService,
    public anticiposService: AnticiposService,
    public usuariosService: UsuariosService,
    public popOverCtrl: PopoverController,
    public tiposGastosService: TiposGastosService,
    public controlGastosService: ControlGastosService,
    public companiasService: CompaniasService,
    public cuentasGastosService: CuentasGastosService,
    public usuariosCentroCostosService: UsuarioCentrosCostosService,
    public proveedoresService: ProveedoresService,
    public limitesService: LimiteCuentasGastosService,
    public adjuntosProcesosService: AdjuntosProcesosService,
    public gestorArchivosService: GestorImagenesService,
    public comentatiosProcesosService: ComentariosProcesosService,
    public servicioCompartidoService: ServicioCompartidoService,
    public alertCtrl: AlertController
  ) {}

  async cargarComentarios() {
    const comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.nuevoGasto.id,
        'GAL'
      );
    this.comentarios = comentarios;
    console.log('comentarios', comentarios);
  }
  async ngOnInit() {
    this.resetearDatos();
    this.montoAnterior = this.nuevoGasto.monto;
    // this.nuevoGasto.tiempo = this.nuevoGasto.tiempo
    //   ? this.nuevoGasto.tiempo.trim()
    //   : '';
    console.log(this.nuevoGasto);

    const gastos = this.cuentasGastosService.cuentasGastos;
    const i = gastos.findIndex(
      (gasto) => gasto.cuentA_ID === this.nuevoGasto.iD_CUENTA_GASTO
    );
    if (i >= 0) {
      this.tiposGastosService.tipo = gastos[i];
      console.log(gastos[i], 'tipo');
    }

    if (this.nuevoGasto.estado === 'R') {
      this.alertasService.message(
        environment.appName,
        'El gasto ha sido rechazado. Por favor, revisa los comentarios.'
      );
    }
    this.estado = this.nuevoGasto.estado;
    this.cargarListaDeLimites();
    this.cargarCentrosDeCosto();
    this.cargarAdjuntos();
    this.cargarComentarios();
  }
  resetearDatos() {
    this.montoAnterior = 0;
    this.readonly = true;
    this.tiposGastos = [];
    this.proveedores = [];
    this.limiteGeneral = 0;
    this.porcentajeTolerancia = 0;

    this.listaDeLimites = [];
    this.adjuntos = [];

    this.centrosDeCostos = [];
    this.mostrarCentros = true;
    this.proveedor = null;
    this.comentarios = [];
    this.tiempo = null;
    this.estado = null;
    this.tiposGastosService.tipo = null;
    this.gestorArchivosService.resetMedia();
  }

  async cargarAdjuntos() {
    const adjuntos =
      await this.adjuntosProcesosService.syncGetAdjuntosByIdProcesoToPromise(
        this.nuevoGasto.id,
        'GAL'
      );
    this.adjuntos = adjuntos;
  }

  async actualziarGasto() {
    if (
      !this.nuevoGasto.referencia ||
      !this.nuevoGasto.monto ||
      !this.nuevoGasto.proveedor ||
      !this.nuevoGasto.descripcion ||
      !this.nuevoGasto.centrO_COSTOS
    ) {
      return this.usuariosService.presentAlert(
        environment.appName,
        'Todos los campos son requeridos!..'
      );
    }
    if (
      this.nuevoGasto.referencia.length < 20 ||
      this.nuevoGasto.referencia.length > 20
    ) {
      return this.usuariosService.presentAlert(
        environment.appName,
        'El número de factura ingresado es demasiado corto. Debe contener 20 dígitos.'
      );
    }
    if (Number(this.nuevoGasto.monto) <= 0) {
      return this.alertasService.message(
        environment.appName,
        'Lo sentimos el monto debe ser mayor a 0'
      );
    }
    if (
      (this.nuevoGasto.monto < 0 &&
        this.montoAnterior !== this.nuevoGasto.monto) ||
      (this.nuevoGasto.monto >
        this.servicioCompartidoService.anticipoLinea.restante &&
        this.montoAnterior !== this.nuevoGasto.monto)
    ) {
      return this.alertasService.message(
        environment.appName,
        'Lo sentimos el monto excede el limite de disponible'
      );
    }
    this.alertasService.presentaLoading('Guardando cambios...');
    this.nuevoGasto.iD_CUENTA_GASTO = this.tiposGastosService.tipo.cuentA_ID;

    this.controlGastosService.accionGasto = true;

    await this.gastosConAnticipoService.syncPutGastoConAnticipoToPromise(
      this.nuevoGasto
    );

    const anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(
      this.servicioCompartidoService.anticipoLinea.id
    );
    const anticipo = anticipos[0];
    anticipo.utilizado -= this.montoAnterior;
    anticipo.utilizado += this.nuevoGasto.monto;

    anticipo.restante = anticipo.monto - anticipo.utilizado;

    const lineas = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
      this.servicioCompartidoService.anticipoLinea.iD_LINEA
    );
    await this.anticiposService.syncPutAnticipoToPromise(anticipo);
    const linea = lineas[0];
    if (linea.estado === 'R') {
      linea.estado = 'RA';
    }
    linea.utilizado -= this.montoAnterior;
    linea.utilizado += this.nuevoGasto.monto;
    linea.restante = linea.monto - linea.utilizado;

    this.servicioCompartidoService.anticipoLinea.utilizado -=
      this.montoAnterior;
    this.servicioCompartidoService.anticipoLinea.utilizado +=
      this.nuevoGasto.monto;

    this.servicioCompartidoService.anticipoLinea.restante =
      linea.monto - linea.utilizado;
    await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
    this.alertasService.loadingDissmiss();
    this.modalCtrl.dismiss(true);
    this.alertasService.message(environment.appName, 'Gasto Actualizado!.');
  }
  adjuntarImagen() {
    if (
      (this.nuevoGasto.iD_TIPO_FACTURA === 'G' && this.adjuntos.length === 3) ||
      (this.nuevoGasto.iD_TIPO_FACTURA === 'S' && this.adjuntos.length === 1)
    ) {
      this.alertasService.message(
        environment.appName,
        'Todos los archivos adjuntos han sido completados.'
      );
      return;
    }
    this.gestorArchivosService
      .seleccionarArchivo(
        this.servicioCompartidoService.anticipo.fechA_INICIAL,
        this.servicioCompartidoService.anticipo.fechA_FINAL
      )
      .then(async (numeroConsecutivo) => {
        this.changeDetector.detectChanges();
        await this.gestorArchivosService.enviarArchivos(
          this.nuevoGasto.id,
          'GAL'
        );
        this.cargarAdjuntos();
      });
  }

  regresar() {
    this.modalCtrl.dismiss();
  }

  async calendarioPopOver() {
    const popover = await this.popOverCtrl.create({
      component: CalendarioPopoverPage,
      cssClass: 'my-custom-class',
      translucent: true,
      componentProps: {
        fecha: this.nuevoGasto.fecha,
      },
    });
    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (data !== undefined) {
      const fechaInicial = new Date(
        this.servicioCompartidoService.anticipoLinea.fechA_INICIAL
      );
      fechaInicial.setHours(0, 0, 0, 0);
      const fechaCorte = new Date(
        this.servicioCompartidoService.anticipoLinea.fechA_FINAL
      );
      fechaCorte.setHours(0, 0, 0, 0);
      const nuevaFecha = new Date(data.fecha);
      nuevaFecha.setHours(0, 0, 0, 0);
      if (nuevaFecha.getTime() > fechaCorte.getTime()) {
        this.usuariosService.presentAlert(
          environment.appName,
          'La fecha no pude ser mayor que la fecha de corte.'
        );
        return;
      }
      if (nuevaFecha.getTime() < fechaInicial.getTime()) {
        this.usuariosService.presentAlert(
          environment.appName,
          'La fecha no pude ser menor que la fecha de inicial.'
        );
        return;
      }
      this.nuevoGasto.fecha = data.fecha;
      this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
    }
  }

  async deleteGastoConAnticipo() {
    this.alertasService.presentaLoading('Eliminando Gasto!');
    const anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(
      this.servicioCompartidoService.anticipoLinea.id
    );
    const anticipo = anticipos[0];

    anticipo.utilizado -= this.nuevoGasto.monto;
    anticipo.restante = anticipo.monto - anticipo.utilizado;

    const lineas = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
      this.servicioCompartidoService.anticipoLinea.iD_LINEA
    );
    await this.anticiposService.syncPutAnticipoToPromise(anticipo);
    const linea = lineas[0];
    linea.utilizado -= this.nuevoGasto.monto;
    linea.restante = linea.monto - linea.utilizado;
    this.servicioCompartidoService.anticipoLinea.utilizado -=
      this.nuevoGasto.monto;

    this.servicioCompartidoService.anticipoLinea.restante =
      linea.monto - linea.utilizado;

    await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
    this.gastosConAnticipoService.syncDeleteGastoConAnticipoToPromise(
      this.nuevoGasto.id
    );
    this.controlGastosService.accionGasto = true;
    this.alertasService.loadingDissmiss();
    this.modalCtrl.dismiss(true);
  }


  async cargarListaDeLimites() {
  this.listaDeLimites = [];

  const limites = await this.limitesService.syncGetLimiteCuentasGastosByIdGastoToPromise(
    this.tiposGastosService.tipo.gasto
  );

  if (!limites || limites.length === 0) {
    return;
  }

  // Get current day of week (0 = Sunday, 1 = Monday, etc.)
  const currentDay = new Date().getDay();
  const dayMap = {
    0: 'D', // Sunday
    1: 'L', // Monday
    2: 'M', // Tuesday
    3: 'X', // Wednesday
    4: 'J', // Thursday
    5: 'V', // Friday
    6: 'S'  // Saturday
  };
  const currentDayCode = dayMap[currentDay];

  // Filter by user/department/provider AND by day
  this.listaDeLimites = limites.filter((limite) => {
    // Check if the record matches user/department/provider criteria
    const matchesCriteria =
      (limite.iD_DEPARTAMENTO && limite.iD_DEPARTAMENTO === this.usuariosService.usuario.iD_DEPARTAMENTO && limite.iD_TIPO_LIMITE ==='A') ||
      (limite.iD_PROVEEDOR && limite.iD_PROVEEDOR === this.nuevoGasto.iD_PROVEEDOR && limite.iD_TIPO_LIMITE ==='A') ||
      (limite.iD_USUARIO && limite.iD_USUARIO === this.usuariosService.usuario.id && limite.iD_TIPO_LIMITE ==='A');

    if (!matchesCriteria) return false;

    // Check day filter
    const dia = limite.dia;
    if (dia === 'T') return true; // Todos los días - always valid

    if (dia === 'F') {
      // Lunes - Viernes (Monday - Friday: 1-5)
      return currentDay >= 1 && currentDay <= 5;
    }

    // Specific day check
    return dia === currentDayCode;
  });

  console.log('this.listaDeLimites ', this.listaDeLimites);

  this.tiempo = this.listaDeLimites.find(
    (f) => f.id === this.nuevoGasto.iD_TIPO_LIMITE
  );

  if (this.tiempo) {
    this.limiteGeneral = this.tiempo.montO_DIARIO;
    this.porcentajeTolerancia = this.tiempo.porcentajE_TOLERANCIA;
  }
}


  async cargarListaDeLimites222() {
    this.listaDeLimites = [];

    const limites =
      await this.limitesService.syncGetLimiteCuentasGastosByIdGastoToPromise(
        this.tiposGastosService.tipo.gasto
      );

    if (!limites || limites.length === 0) {
      return;
    }

    this.listaDeLimites = limites.filter(
      (limite) =>
        (limite.iD_DEPARTAMENTO &&
          limite.iD_DEPARTAMENTO ===
            this.usuariosService.usuario.iD_DEPARTAMENTO) ||
        (limite.iD_PROVEEDOR &&
          limite.iD_PROVEEDOR === this.nuevoGasto.iD_PROVEEDOR) ||
        (limite.iD_USUARIO &&
          limite.iD_USUARIO === this.usuariosService.usuario.id)
    );
    this.tiempo = this.listaDeLimites.find(
      (f) => f.id === this.nuevoGasto.iD_TIPO_LIMITE
    );
    if (this.tiempo) {
      this.limiteGeneral = this.tiempo.montO_DIARIO;
      this.porcentajeTolerancia = this.tiempo.porcentajE_TOLERANCIA;
    }
  }

  calcularMonto() {
    if (!this.tiposGastosService.tipo) {
      return;
    }

    // Solo aplicamos el límite si limiteGeneral > 0
    if (this.limiteGeneral > 0) {
      const limiteAjustado =
        this.limiteGeneral *
        (1 +
          (this.porcentajeTolerancia > 0
            ? this.porcentajeTolerancia / 100
            : 0));

      const monto = Number(this.nuevoGasto.monto);

      if (monto > limiteAjustado) {
        setTimeout(() => {
          this.nuevoGasto.monto = 0;
          this.nuevoGasto.montO_DESCUENTO = 0;
          this.nuevoGasto.montO_IMPUESTO_SERVICIO = 0;
          this.nuevoGasto.porcentajeiva = 0;
          this.nuevoGasto.montoiva = 0;
          this.nuevoGasto.total = 0;
        }, 100);

        this.alertasService.message(
          environment.appName,
          `El monto excede el límite permitido de ${limiteAjustado.toFixed(2)}.`
        );
        return;
      }
    }

    const monto = Number(this.nuevoGasto.monto);
    const iva = Number(this.nuevoGasto.montoiva);
    const descuento = Number(this.nuevoGasto.montO_DESCUENTO);
    const impuestoServicio = Number(this.nuevoGasto.montO_IMPUESTO_SERVICIO);

    this.nuevoGasto.total = monto + iva - descuento + impuestoServicio;
  }

  limiteMultiple($event) {
    const limite = $event.detail.value;
    console.log('limite', limite);
    this.nuevoGasto.iD_TIPO_LIMITE = limite.id;
    this.limiteGeneral = limite.montO_DIARIO;
    this.porcentajeTolerancia = limite.porcentajE_TOLERANCIA;
    this.calcularMonto();
  }
  async cargarCentrosDeCosto() {
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.servicioCompartidoService.anticipo.iD_SUCURSAL
      );
    let centrosCostosProveedores = [];
    if (this.nuevoGasto.iD_PROVEEDOR) {
      centrosCostosProveedores =
        await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
          'P',
          this.nuevoGasto.iD_PROVEEDOR
        );
    }

    this.centrosDeCostos = this.centrosDeCostos.concat(
      centrosCostosSucursales,
      centrosCostosProveedores,
      this.usuariosCentroCostosService.centrosCostosUsuario,
      this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento
    );
  }

  async centrosDeCosto() {
    const modal = await this.modalCtrl.create({
      component: CentrosDeCostosPage,
      componentProps: {
        centrosDeCostos: this.centrosDeCostos,
      },
      mode: 'ios',
      initialBreakpoint: 0.55,
      breakpoints: [0, 0.25, 0.5, 0.75],
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.nuevoGasto.iD_CENTRO_COSTO = data.id;
      this.nuevoGasto.centrO_COSTOS = data.centrO_COSTO;
    }
  }

  async eliminarAdjunto(index) {
    await this.adjuntosProcesosService.syncDeleteAdjuntoProcesoToPromise(
      this.adjuntos[index].id
    );
    this.cargarAdjuntos();
  }

  async mostrarComentarios() {
    const modal = await this.modalCtrl.create({
      component: ComentariosPage,
      componentProps: {
        id: this.nuevoGasto.id,
        proceso: 'GAL',
      },
      mode: 'ios',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    this.cargarComentarios();
  }


  getImpuestoDisplay(): string {
    const porcentaje = this.nuevoGasto?.porcentajeiva;
    const monto: any = this.nuevoGasto?.montoiva;
    const moneda =
      this.servicioCompartidoService.anticipo.moneda === 'C' ? '₡' : '$';

    const porcentajeTexto =
      porcentaje != null ? `${Number(porcentaje).toFixed(2)}%` : '';
    const montoTexto =
      monto != null ? `${moneda}${Number(monto).toFixed(2)}` : '';

    if (!porcentaje && !monto) {
      return '0.00';
    }

    return [montoTexto].filter(Boolean).join(' + ');
  }

  async agregarSubtotal() {
  if (!this.tiposGastosService.tipo) {
    this.usuariosService.presentAlert(
      environment.appName,
      'Primero selecciona un tipo de gasto'
    );
    return;
  }
  const alert = await this.alertCtrl.create({
    header: 'Subtotal',
    subHeader: 'Ingresa el monto del subtotal',
    inputs: [
      {
        name: 'monto',
        type: 'number',
        placeholder: 'Monto',
        min: 0,
      },
    ],
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel',
        cssClass: 'secondary',
      },
      {
        text: 'Aceptar',
        handler: (data) => {
          if (data.monto > 0) {
            this.nuevoGasto.monto = data.monto;
          }
          this.calcularMonto();
        },
      },
    ],
  });

  await alert.present();
}

async agregarMontoDescuento() {
  if (!this.tiposGastosService.tipo) {
    this.usuariosService.presentAlert(
      environment.appName,
      'Primero selecciona un tipo de gasto'
    );
    return;
  }
  const alert = await this.alertCtrl.create({
    header: 'Descuento',
    subHeader: 'Ingresa el monto del descuento',
    inputs: [
      {
        name: 'monto',
        type: 'number',
        placeholder: 'Monto',
        min: 0,
      },
    ],
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel',
        cssClass: 'secondary',
      },
      {
        text: 'Aceptar',
        handler: (data) => {
          if (data.monto > 0) {
            this.nuevoGasto.montO_DESCUENTO = data.monto;
          }
          this.calcularMonto();
        },
      },
    ],
  });

  await alert.present();
}

async agregarMontoImpuestoServicio() {
  if (!this.tiposGastosService.tipo) {
    this.usuariosService.presentAlert(
      environment.appName,
      'Primero selecciona un tipo de gasto'
    );
    return;
  }
  const alert = await this.alertCtrl.create({
    header: 'Impuesto de servicio',
    subHeader: 'Ingresa el monto del impuesto',
    inputs: [
      {
        name: 'monto',
        type: 'number',
        placeholder: 'Monto',
        min: 0,
      },
    ],
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel',
        cssClass: 'secondary',
      },
      {
        text: 'Aceptar',
        handler: (data) => {
          if (data.monto > 0) {
            this.nuevoGasto.montO_IMPUESTO_SERVICIO = data.monto;
          }
          this.calcularMonto();
        },
      },
    ],
  });

  await alert.present();
}

async agregarImpuesto() {
  if (!this.tiposGastosService.tipo) {
    this.usuariosService.presentAlert(
      environment.appName,
      'Primero selecciona un tipo de gasto'
    );
    return;
  }
  if (!this.nuevoGasto.monto) {
    this.usuariosService.presentAlert(
      environment.appName,
      'Primero ingresa el monto'
    );
    return;
  }
  const alert = await this.alertCtrl.create({
    header: 'Impuesto de venta',
    subHeader: 'Ingresa el monto del impuesto',
    inputs: [
      {
        name: 'monto',
        type: 'number',
        placeholder: 'Monto del impuesto',
        min: 0,
      },
    ],
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel',
        cssClass: 'secondary',
      },
      {
        text: 'Aceptar',
        handler: (data) => {
          if (data.porcentaje > 0) {
            this.nuevoGasto.porcentajeiva = data.porcentaje;
          }
          if (data.monto > 0) {
            this.nuevoGasto.montoiva = data.monto;
          }
          console.log('Porcentaje:', data.porcentaje);
          this.calcularMonto();
        },
      },
    ],
  });

  await alert.present();
}
}
