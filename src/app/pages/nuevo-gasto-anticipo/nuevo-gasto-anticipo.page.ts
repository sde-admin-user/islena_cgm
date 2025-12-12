import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { GastoConAnticipo } from 'src/app/models/gastoConAnticipo';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';
import { CentrosDeCostosPage } from '../centros-de-costos/centros-de-costos.page';
import { environment } from 'src/environments/environment';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';
@Component({
  selector: 'app-nuevo-gasto-anticipo',
  templateUrl: './nuevo-gasto-anticipo.page.html',
  styleUrls: ['./nuevo-gasto-anticipo.page.scss'],
})
export class NuevoGastoAnticipoPage implements OnInit {
  nuevoGasto: GastoConAnticipo = {
    id: null,
    iD_LINEA_ANTICIPO: this.servicioCompartidosService.anticipoLinea.iD_LINEA,
    iD_CUENTA_GASTO: null,
    iD_TIPO_LIMITE: null,
    iD_CENTRO_COSTO: null,
    iD_PROVEEDOR: null,
    iD_TIPO_FACTURA: 'G',
    fecha: new Date(),
    tarjeta: false,
    excedente: false,
    usuario: this.usuariosService.usuario.usuario,
    referencia: null,
    centrO_COSTOS: null,
    cuentA_CONTABLE: null,
    proveedor: null,
    emisor: null,
    numero: null,
    justificacion: null,
    descripcion: null,
    adjunto: null,
    monto: null,
    porcentajeiva: null,
    montoiva: null,
    comprobantE_PAGO:'',
    estado: 'I',
    observaciones: null,
    porcentajE_DESCUENTO: 0,
    montO_DESCUENTO: null,
    porcentajE_IMPUESTO_SERVICIO: 0,
    montO_IMPUESTO_SERVICIO: null,
    total: null,
  };
  readonly = true;
  tiposGastos: any[] = [];
  proveedores: any[] = [];
  limiteGeneral = 0;
  porcentajeTolerancia = 0;
  centrosDeCostos: any[] = [];
  mostrarCentros = false;
  proveedor: any = null;
  proveedoresDB: any[] = [];
  listaDeLimites: any[] = [];
  tiempo: any = null;

  constructor(
    private usuariosService: UsuariosService,
    private modalCtrl: ModalController,
    public popOverCtrl: PopoverController,
    public anticiposService: AnticiposService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public alertasService: AlertasService,
    public alertCtrl: AlertController,
    public tiposGastosService: TiposGastosService,
    public usuariosCentroCostosService: UsuarioCentrosCostosService,
    public proveedoresService: ProveedoresService,
    public limitesService: LimiteCuentasGastosService,
    public gestorArchivosService: GestorImagenesService,
    public changeDetector: ChangeDetectorRef,
    public servicioCompartidosService: ServicioCompartidoService
  ) {}

  resetearDatos() {
    this.nuevoGasto = {
      id: null,
      iD_LINEA_ANTICIPO: this.servicioCompartidosService.anticipoLinea.iD_LINEA,
      iD_TIPO_LIMITE: null,
      iD_CUENTA_GASTO: null,
      iD_CENTRO_COSTO: null,
      iD_PROVEEDOR: null,
      iD_TIPO_FACTURA: 'G',
      fecha: new Date(),
      tarjeta: false,
      excedente: false,
        comprobantE_PAGO:'',
      usuario: this.usuariosService.usuario.usuario,
      referencia: null,
      centrO_COSTOS: null,
      cuentA_CONTABLE: null,
      proveedor: null,
      emisor: null,
      numero: null,
      justificacion: null,
      descripcion: null,
      adjunto: null,
      monto: null,
      porcentajeiva: 0,
      montoiva: null,
      estado: 'I',
      observaciones: null,
      porcentajE_DESCUENTO: 0,
      montO_DESCUENTO: null,
      porcentajE_IMPUESTO_SERVICIO: 0,
      montO_IMPUESTO_SERVICIO: null,
      total: null,
    };
    this.readonly = true;
    this.tiposGastos = [];
    this.proveedores = [];
    this.limiteGeneral = 0;
    this.porcentajeTolerancia = 0;
    this.centrosDeCostos = [];
    this.mostrarCentros = false;
    this.proveedor = null;
    this.proveedoresDB = [];
    this.listaDeLimites = [];
    this.tiempo = '';
    this.tiposGastosService.tipo = null;
    this.gestorArchivosService.resetMedia();
  }

  ngOnInit() {
    this.cargarDaros();
  }

  cargarDaros() {
    this.resetearDatos();
    this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
    this.cargarCentrosDeCosto();
    this.cargarProveedoresDB();
  }

  async cargarProveedoresDB() {
    this.proveedoresDB =
      await this.proveedoresService.syncGetProveedoresToPromise();
    console.log('proveedores DB', this.proveedoresDB);
  }

  async cargarCentrosDeCosto() {
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.servicioCompartidosService.anticipo.iD_SUCURSAL
      );
    this.centrosDeCostos = this.centrosDeCostos.concat(
      centrosCostosSucursales,
      this.usuariosCentroCostosService.centrosCostosUsuario,
      this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento
    );
   if( this.centrosDeCostos.length > 0){
   this.nuevoGasto.centrO_COSTOS = this.centrosDeCostos[0].centrO_COSTO;
}
    console.log('centros de costos', this.centrosDeCostos );
  }

  async registrarExcedente() {
    const alert = await this.alertCtrl.create({
      header: environment.appName,
      subHeader:
        'El monto supera el disponible del anticipo!. ¿Desea crear un gasto con excedente?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: async () => {
            this.alertasService.presentaLoading('Guardando cambios...');
            // Actualizar Excedente Anticipo, Incrementar Lineas Excedentes
            const montoExcedente =
              this.nuevoGasto.monto -
              this.servicioCompartidosService.anticipoLinea.restante;
            const monto = this.nuevoGasto.monto - montoExcedente;

            const anticipos =
              await this.anticiposService.syncGetUsuarioAnticipoBYId(
                this.servicioCompartidosService.anticipoLinea.id
              );
            const anticipo = anticipos[0];
            anticipo.excedente = anticipo.excedente + montoExcedente;
            anticipo.lineaS_EXCEDENTE += 1;
            const lineaAnticipos =
              await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
                this.servicioCompartidosService.anticipoLinea.iD_LINEA
              );
            const lineaAnticipo = lineaAnticipos[0];
            lineaAnticipo.restante = 0;
            lineaAnticipo.utilizado = lineaAnticipo.monto;
            lineaAnticipo.excedente = lineaAnticipo.excedente + montoExcedente;
            // Actualizar Excedente linea Anticipo
            this.nuevoGasto.excedente = true;
            this.nuevoGasto.iD_CUENTA_GASTO =
              this.tiposGastosService.tipo.gasto;
            this.servicioCompartidosService.anticipoLinea.restante = 0;
            this.servicioCompartidosService.anticipoLinea.utilizado =
              this.servicioCompartidosService.anticipoLinea.monto -
              this.servicioCompartidosService.anticipoLinea.restante;
            this.servicioCompartidosService.anticipoLinea.excedente +=
              montoExcedente;

            this.gastosConAnticipoService
              .syncPostGastoConAnticipoToPromise([this.nuevoGasto])
              .then(
                async (resp) => {
                  await this.anticiposService.syncPutAnticipoToPromise(
                    anticipo
                  );
                  await this.anticiposService.syncPutLineaAnticipoToPromise(
                    lineaAnticipo
                  );
                  // post images en execedente
                  this.usuariosService.loadingDissmiss();
                  this.modalCtrl.dismiss(true);
                  this.usuariosService.presentAlert(
                    environment.appName,
                    'Gasto Registrado'
                  );
                },
                (error) => {
                  this.usuariosService.loadingDissmiss();
                  this.usuariosService.presentAlert(
                    environment.appName,
                    'ERROR sincronizando con la BD...!!!'
                  );
                }
              );
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }

  async registrarGasto() {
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
      this.nuevoGasto.monto >
      this.servicioCompartidosService.anticipoLinea.restante
    ) {
      return this.registrarExcedente();
    }
    this.alertasService.presentaLoading('Guardando cambios...');
    this.nuevoGasto.iD_CUENTA_GASTO = this.tiposGastosService.tipo.gasto;
    const anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(
      this.servicioCompartidosService.anticipoLinea.id
    );
    const anticipo = anticipos[0];
    const lineaAnticipos =
      await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
        this.servicioCompartidosService.anticipoLinea.iD_LINEA
      );

    const lineaAnticipo = lineaAnticipos[0];

    // anticipo
    anticipo.restante -= this.nuevoGasto.total;
    anticipo.utilizado = anticipo.monto - anticipo.restante;

    // linea

    lineaAnticipo.restante -= this.nuevoGasto.total;
    lineaAnticipo.utilizado = lineaAnticipo.monto - lineaAnticipo.restante;

    // anticipo vista

    this.servicioCompartidosService.anticipoLinea.restante -=
      this.nuevoGasto.monto;
    this.servicioCompartidosService.anticipoLinea.utilizado =
      this.servicioCompartidosService.anticipoLinea.monto -
      this.servicioCompartidosService.anticipoLinea.restante;
    // post imagenes ya estaba
    this.gastosConAnticipoService
      .syncPostGastoConAnticipoToPromise([this.nuevoGasto])
      .then(
        async (resp: any) => {
          console.log('resprespresp', resp);
          await this.anticiposService.syncPutAnticipoToPromise(anticipo);
          await this.anticiposService.syncPutLineaAnticipoToPromise(
            lineaAnticipo
          );

          this.gestorArchivosService.enviarArchivos(resp[0].id, 'GAL');
          this.usuariosService.loadingDissmiss();
          this.usuariosService.presentAlert(
            environment.appName,
            'Gasto Registrado'
          );
          this.modalCtrl.dismiss(true);
        },
        (error) => {
          this.usuariosService.loadingDissmiss();
          this.usuariosService.presentAlert(
            environment.appName,
            'Lo sentimos algo salio mal!.'
          );
        }
      );
  }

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
      this.servicioCompartidosService.anticipo.moneda === 'C' ? '₡' : '$';

    const porcentajeTexto =
      porcentaje != null ? `${Number(porcentaje).toFixed(2)}%` : '';
    const montoTexto =
      monto != null ? `${moneda}${Number(monto).toFixed(2)}` : '';

    if (!porcentaje && !monto) {
      return '0.00';
    }

    return [montoTexto].filter(Boolean).join(' + ');
  }

  async calendarioPopOver() {
    if (!this.tiposGastosService.tipo) {
      return this.usuariosService.presentAlert(
        environment.appName,
        'Debes seleccionar un tipo de gasto primero'
      );
    }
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
      if (
        this.servicioCompartidosService.validarFecha(
          data.fecha,
          this.servicioCompartidosService.anticipo.fechA_INICIAL,
          this.servicioCompartidosService.anticipo.fechA_FINAL
        )
      ) {
        const nuevaFecha = new Date(data.fecha);
        this.nuevoGasto.fecha = nuevaFecha;
        this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
      }
    }
  }

  regresar() {
    this.modalCtrl.dismiss();
  }

  async tiposGastosModal() {
    const sucursal = this.usuariosService.usuario.iD_SUCURSAL;

    await this.tiposGastosService.tiposGastosModal(sucursal);

    if (this.tiposGastosService.tipo) {
      this.limiteGeneral = 0;
      this.porcentajeTolerancia = 0;

      const proveedores =
        await this.proveedoresService.syncGetProveedoresByIdGastoToPromise(
          this.tiposGastosService.tipo.gasto
        );
      for (let i = 0; i < proveedores.length; i++) {
        let find = this.proveedoresDB.find(
          (p) => proveedores[i].iD_PROVEEDOR === p.id
        );
        if (find) {
          this.proveedores.push(find);
        }
      }
      if (this.proveedores.length === 0) {
        this.cargarListaDeLimites();
        this.mostrarCentros = true;
      }
      console.log('proveedores', proveedores);

      this.nuevoGasto.proveedor = null;
      this.cargarCentrosDeCosto();
    }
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
  async cargarListaDeLimites2222() {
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
    } else {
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

  async proveedorSeleccionado(event: any) {
    const proveedor = event.detail.value; // Extract the selected provider object
    console.log('Proveedor seleccionado:', proveedor);

    if (!proveedor) {
      return;
    } // Prevent errors if no provider is selected
    this.nuevoGasto.proveedor = proveedor.nombrE_PROVEEDOR;
    this.nuevoGasto.iD_PROVEEDOR = proveedor.id;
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
    this.cargarListaDeLimites();
  }

  adjuntarImagen() {
    if (!this.tiposGastosService.tipo) {
      return this.usuariosService.presentAlert(
        environment.appName,
        'Debes seleccionar un tipo de gasto primero'
      );
    }
    if (
      (this.nuevoGasto.iD_TIPO_FACTURA === 'G' &&
        this.gestorArchivosService.files.length === 3) ||
      (this.nuevoGasto.iD_TIPO_FACTURA === 'S' &&
        this.gestorArchivosService.files.length === 1)
    ) {
      this.alertasService.message(
        environment.appName,
        'Todos los archivos adjuntos han sido completados.'
      );
      return;
    }
    this.gestorArchivosService
      .seleccionarArchivo(
        this.servicioCompartidosService.anticipo.fechA_INICIAL,
        this.servicioCompartidosService.anticipo.fechA_FINAL
      )
      .then((datosExtraidos) => {
        this.changeDetector.detectChanges();
        if (datosExtraidos) {
          const {
            NumeroConsecutivo,
            Emisor,
            Numero,
            Nombre,
            TotalVenta,
            TotalImpuesto,
            MontoDescuento,
            TotalOtrosCargos,
            FechaEmision,
          } = datosExtraidos;
          console.log('TotalImpuesto', TotalImpuesto);
          console.log('datosExtraidos', datosExtraidos);
          // Asignar valores extraídos al nuevo gasto
          if (!this.nuevoGasto.referencia) {
            this.nuevoGasto.referencia = NumeroConsecutivo;
          }

          if (!this.nuevoGasto.emisor) {
            this.nuevoGasto.emisor = Emisor;
          }
          if (FechaEmision && this.nuevoGasto.fecha !== FechaEmision) {
            this.nuevoGasto.fecha = FechaEmision;
          }
          if (!this.nuevoGasto.numero) {
            this.nuevoGasto.numero = Numero;
          }
          if (!this.nuevoGasto.proveedor) {
            this.nuevoGasto.proveedor = Nombre;
          }
          if (!this.nuevoGasto.monto) {
            this.nuevoGasto.monto = Number(TotalVenta);
          }
          if (!this.nuevoGasto.montoiva) {
            this.nuevoGasto.montoiva = Number(TotalImpuesto);
          }
          if (!this.nuevoGasto.montO_DESCUENTO) {
            this.nuevoGasto.montO_DESCUENTO = Number(MontoDescuento);
          }
          if (!this.nuevoGasto.montO_IMPUESTO_SERVICIO) {
            this.nuevoGasto.montO_IMPUESTO_SERVICIO = Number(TotalOtrosCargos);
          }
          this.nuevoGasto.total =
            this.nuevoGasto.monto +
            this.nuevoGasto.montoiva -
            this.nuevoGasto.montO_DESCUENTO +
            this.nuevoGasto.montO_IMPUESTO_SERVICIO;
        }
      });
  }

  eliminarAdjunto(index) {
    this.gestorArchivosService.files.splice(index, 1);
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
