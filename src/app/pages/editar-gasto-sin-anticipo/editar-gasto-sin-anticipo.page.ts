import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { TiposGastos } from 'src/app/models/tiposGastos';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { environment } from 'src/environments/environment';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { CentrosDeCostosPage } from '../centros-de-costos/centros-de-costos.page';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { AdjuntosProcesosService } from 'src/app/services/adjuntos-procesos.service';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { ComentariosPage } from '../comentarios/comentarios.page';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';

@Component({
  selector: 'app-editar-gasto-sin-anticipo',
  templateUrl: './editar-gasto-sin-anticipo.page.html',
  styleUrls: ['./editar-gasto-sin-anticipo.page.scss'],
})
export class EditarGastoSinAnticipoPage {
  @Input() nuevoGasto: GastoSinAnticipo;
  @Input() tipo: TiposGastos;
  comentarios: any[] = [];
  readonly = true;

  sucursales = [];

  tiposGastos: any[] = [];
  proveedores: any[] = [];

  limiteGeneral = 0;
  porcentajeTolerancia = 0;

  tiempo: any = null;
  centrosDeCostos: any[] = [];
  mostrarCentros = false;
  proveedor: any = null;

  adjuntos: any[] = [];
  tarjetas: any[] = [];
  listaDeLimites: any[] = [];
  estado = null;
  constructor(
    public alertasService: AlertasService,
    public gastosSinAnticiposService: GastosSinAnticipoService,
    public controlGastosService: ControlGastosService,
    public gestorImagenesService: GestorImagenesService,
    public changeDetector: ChangeDetectorRef,
    public modalCtrl: ModalController,
    public popOverCtrl: PopoverController,
    public tiposGastosService: TiposGastosService,
    public usuariosService: UsuariosService,
    public companiasService: CompaniasService,
    public usuariosCentroCostosService: UsuarioCentrosCostosService,
    public limitesService: LimiteCuentasGastosService,
    public proveedoresService: ProveedoresService,
    public sucursalesService: SucursalesService,
    public gestorArchivosService: GestorImagenesService,
    public cuentasGastosService: CuentasGastosService,
    public adjuntosProcesosService: AdjuntosProcesosService,
    public tarjetasService: TarjetasService,
    public tiposGastosTarjetasService: TiposDeGastosTarjetasService,
    public comentatiosProcesosService: ComentariosProcesosService,
    public horariosTarjetasService: HorarioTarjetasService,
    public servicioCompartidoService: ServicioCompartidoService,
    public alertCtrl: AlertController
  ) {}
  async presentImpuestoAlert() {
    if (!this.tiposGastosService.tipo) {
      this.usuariosService.presentAlert(
        environment.appName,
        'Debes seleccionar un tipo de gasto primero'
      );
      return;
    }
    if (!this.nuevoGasto.monto) {
      this.usuariosService.presentAlert(
        environment.appName,
        'Debes de agregar el monto primero'
      );
      return;
    }
    const alert = await this.alertCtrl.create({
      header: 'Impuesto de venta',
      //  porcentaje de impuesto o
      subHeader: 'Agrega el monto de impuesto',
      inputs: [
        // {
        //   name: 'porcentaje',
        //   type: 'number',
        //   placeholder: 'Porcentaje de impuesto (%)',
        //   min: 0,
        //   max: 100
        // },
        {
          name: 'monto',
          type: 'number',
          placeholder: 'Monto fijo de impuesto',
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
  getImpuestoDisplay(): string {
    const porcentaje = this.nuevoGasto?.porcentajeiva;
    const monto: any = this.nuevoGasto?.montoiva;
    const moneda =
      this.servicioCompartidoService.periodoActual.moneda === 'C' ? '₡' : '$';

    const porcentajeTexto = porcentaje ? `${porcentaje}%` : '';
    const montoTexto = monto ? `${moneda}${parseFloat(monto).toFixed(2)}` : '';

    if (!porcentaje && !monto) {
      return '0.00';
    }

    return [porcentajeTexto, montoTexto].filter(Boolean).join(' + ');
  }
  async ionViewWillEnter() {
    console.log('this.nuevoGasto', this.nuevoGasto);
    this.listaDeLimites = [];
    this.tiempo = null;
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
        'El gasto ha sido rechazado. Consulta los comentarios para más información.'
      );
    }
    if (this.nuevoGasto.metodO_DE_PAGO === 'T') {
      this.cargarTarjetas();
    }
        this.estado = this.nuevoGasto.estado;
    this.cargarListaDeLimites();
    await this.cargarAdjuntos();
    this.cargarComentarios();
    await this.cargarSucursales();
    await this.cargarCentrosDeCosto();
  }

  async cargarAdjuntos() {
    const adjuntos =
      await this.adjuntosProcesosService.syncGetAdjuntosByIdProcesoToPromise(
        this.nuevoGasto.id,
        'GSAL'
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

    this.alertasService.presentaLoading('Guardando cambios...');
    this.nuevoGasto.iD_CUENTA_GASTO = this.tiposGastosService.tipo
      ? this.tiposGastosService.tipo.gasto
      : this.nuevoGasto.iD_CUENTA_GASTO;
    if (this.gestorImagenesService.images.length > 0) {
      this.nuevoGasto.adjunto = this.gestorImagenesService.images[0].fileName;
    }

    await this.gastosSinAnticiposService.syncPutGastoSinAnticipoToPromise(
      this.nuevoGasto
    );
    this.modalCtrl.dismiss(true);
    this.alertasService.loadingDissmiss();
    this.alertasService.message(environment.appName, 'Gasto Actualizado!.');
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
      const fechaInicial = new Date(this.controlGastosService.fechaInicioMes);
      fechaInicial.setHours(0, 0, 0, 0);
      const fechaCorte = new Date(this.controlGastosService.fechaFinMes);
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
      this.nuevoGasto.fecha = nuevaFecha;
      this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
    }
  }

  async deleteGastoSinAnticipo() {
    await this.gastosSinAnticiposService.syncDeleteGastoSinAnticipoToPromise(
      this.nuevoGasto.id
    );
    this.controlGastosService.accionGasto = true;
    this.controlGastosService.sincronizarGastos();

    this.modalCtrl.dismiss(true);
    this.alertasService.loadingDissmiss();
  }

  async cargarCentrosDeCosto() {
    if (!this.servicioCompartidoService.periodoActual.iD_SUCURSAL) {
      return;
    }
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.servicioCompartidoService.periodoActual.iD_SUCURSAL
      );
    this.centrosDeCostos = this.centrosDeCostos.concat(
      centrosCostosSucursales,
      this.usuariosCentroCostosService.centrosCostosUsuario,
      this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento
    );
  }
  async cargarSucursales() {
    const sucursales =
      await this.sucursalesService.syncGetSucursalesToPromise();
    if (this.usuariosService.usuario.iD_SUCURSAL === 1) {
      this.sucursales = sucursales.filter(
        (s) => s.id !== this.usuariosService.usuario.iD_SUCURSAL
      );
    } else {
      this.sucursales = sucursales.filter(
        (s) => s.id === this.usuariosService.usuario.iD_SUCURSAL
      );
    }
  }
  percentageToMoney($event) {
    this.nuevoGasto.montoiva =
      ($event.detail.value / 100) * this.nuevoGasto.monto;
  }
  companiasChange($event) {
    this.usuariosCentroCostosService
      .syncGetCentrosDeCostoToPromise('S', $event.detail.value)
      .then((centros: any) => {
        this.cargarCentrosDeCosto();
      });
  }
  moneyToPercentage($event) {
    this.nuevoGasto.porcentajeiva =
      ($event.detail.value * 100) / this.nuevoGasto.monto;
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
        this.servicioCompartidoService.periodoActual.fechA_INICIAL,
        this.servicioCompartidoService.periodoActual.fechA_FINAL
      )
      .then(async (numeroConsecutivo) => {
        this.changeDetector.detectChanges();
        await this.gestorArchivosService.enviarArchivos(
          this.nuevoGasto.id,
          'GSAL'
        );
        this.cargarAdjuntos();
      });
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
      (limite.iD_DEPARTAMENTO && limite.iD_DEPARTAMENTO === this.usuariosService.usuario.iD_DEPARTAMENTO && limite.iD_TIPO_LIMITE ==='T') ||
      (limite.iD_PROVEEDOR && limite.iD_PROVEEDOR === this.nuevoGasto.iD_PROVEEDOR && limite.iD_TIPO_LIMITE ==='T') ||
      (limite.iD_USUARIO && limite.iD_USUARIO === this.usuariosService.usuario.id && limite.iD_TIPO_LIMITE ==='T');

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
  async proveedorSeleccionado(event: any) {
    const proveedor = event.detail.value; // Extract the selected provider object
    console.log('Proveedor seleccionado:', proveedor);

    if (!proveedor) {
      return;
    } // Prevent errors if no provider is selected
    this.nuevoGasto.proveedor = proveedor.nombrE_PROVEEDOR;
    const centrosCostosUsuarioDepartamento =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'P',
        proveedor.id
      );

    if (centrosCostosUsuarioDepartamento.length > 0) {
      this.centrosDeCostos = this.centrosDeCostos.concat(
        centrosCostosUsuarioDepartamento
      );
    }

    this.mostrarCentros = true;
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

  async cargarComentarios() {
    const comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.nuevoGasto.id,
        'GSAL'
      );
    this.comentarios = comentarios;
    console.log('comentarios', comentarios);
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
        proceso: 'GSAL',
      },
      mode: 'ios',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    this.cargarComentarios();
  }

  async cargarTarjetas() {
    this.tarjetas = [];
    const tarjetas =
      await this.tarjetasService.syncGetTarjetasByIdUsuarioToPromise(
        this.usuariosService.usuario.id
      );
    for (const tarjeta of tarjetas) {
      const tiposDeGastos =
        await this.tiposGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(
          tarjeta.id
        );

      const find = tiposDeGastos.find(
        (t) => t.iD_TIPO_GASTO === this.tiposGastosService.tipo.gasto
      );

      if (find && tarjeta.estado) {
        const horarios =
          await this.horariosTarjetasService.syncGetHorarioTarjetaToPromise(
            tarjeta.id
          );
        console.log('horarios', horarios);
        this.tarjetas.push(tarjeta);
      }
    }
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
