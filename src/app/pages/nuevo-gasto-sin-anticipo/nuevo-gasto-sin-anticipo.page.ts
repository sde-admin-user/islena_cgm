import { Component, ChangeDetectorRef } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { CompaniasService } from 'src/app/services/companias.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { ProveedoresService } from 'src/app/services/proveedores.service';
import { LimiteCuentasGastosService } from 'src/app/services/limite-cuentas-gastos.service';
import { environment } from 'src/environments/environment';
import { CentrosDeCostosPage } from '../centros-de-costos/centros-de-costos.page';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';

@Component({
  selector: 'app-nuevo-gasto-sin-anticipo',
  templateUrl: './nuevo-gasto-sin-anticipo.page.html',
  styleUrls: ['./nuevo-gasto-sin-anticipo.page.scss'],
})
export class NuevoGastoSinAnticipoPage {
  nuevoGasto: GastoSinAnticipo = {
    id: null,
    iD_PERIODO_LIQUIDACION: this.gastosSinAnticipoService.periodo.id,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_CUENTA_GASTO: null,
    iD_CENTRO_COSTO: null,
    iD_PROVEEDOR: null,
    modificadO_POR: null,
    fecha: new Date(),
    fechA_INICIAL: this.controlGastosService.fechaInicioS,
    fechA_FINAL: this.controlGastosService.fechaFinS,
    identificador: null,
    centrO_COSTOS: this.usuariosCentroCostosService.centroCosto.centrO_COSTO,
    cuentA_CONTABLE: null,
    moneda: this.gastosSinAnticipoService.periodo.moneda,
    referencia: null,
    proveedor: '',
    emisor: null,
    comprobantE_PAGO: null,
    numero: null,
    justificacion: 'justificacion',
    descripcion: null,
    adjunto: null,
    monto: null,
    porcentajeiva: null,
    montoiva: null,
    estado: 'I',
    observaciones: 'observaciones',
    iD_METODO_DE_PAGO: null,
    metodO_DE_PAGO: 'T',
    iD_TIPO_LIMITE: 'E',
    iD_TIPO_FACTURA: 'G',
    iD_CATEGORIA_LIMITE: 'G',
    porcentajE_DESCUENTO: 0,
    montO_DESCUENTO: null,
    porcentajE_IMPUESTO_SERVICIO: 0,
    montO_IMPUESTO_SERVICIO: null,
    total: null,
  };
  readonly = true;
  sucursales = [];
  tiposGastos: any[] = [];
  proveedores: any[] = [];
  limiteGeneral = 0;
  porcentajeTolerancia = 0;
  centrosDeCostos: any[] = [];
  mostrarCentros = false;
  proveedor: any = null;
  tarjetas: any[] = [];
  proveedoresDB: any[] = [];
  listaDeLimites: any[] = [];
  tarjeta = null;
  tiempo: any = null;

  constructor(
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController,
    public popOverCtrl: PopoverController,
    public gestorImagenesService: GestorImagenesService,
    public changeDetector: ChangeDetectorRef,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public alertasService: AlertasService,
    public controlGastosService: ControlGastosService,
    public tiposGastosService: TiposGastosService,
    public alertCtrl: AlertController,
    public gastosConAnticipoService: GastosConAnticipoService,
    public companiasService: CompaniasService,
    public usuariosCentroCostosService: UsuarioCentrosCostosService,
    public sucursalesService: SucursalesService,
    public proveedoresService: ProveedoresService,
    public limitesService: LimiteCuentasGastosService,
    public gestorArchivosService: GestorImagenesService,
    public tarjetasService: TarjetasService,
    public tiposGastosTarjetasService: TiposDeGastosTarjetasService,
    public horariosTarjetasService: HorarioTarjetasService,
    public servicioCompartidoService: ServicioCompartidoService
  ) {}

  ionViewWillEnter() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.resetearDatos();
    this.cargarSucursales();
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
      this.servicioCompartidoService.periodoActual.moneda === 'C' ? '₡' : '$';

    const porcentajeTexto =
      porcentaje != null ? `${Number(porcentaje).toFixed(2)}%` : '';
    const montoTexto =
      monto != null ? `${moneda}${Number(monto).toFixed(2)}` : '';

    return [montoTexto].filter(Boolean).join(' + ');
  }

  resetearDatos(): void {
    this.nuevoGasto = {
      id: null,
      iD_PERIODO_LIQUIDACION: this.gastosSinAnticipoService.periodo.id,
      iD_USUARIO: this.usuariosService.usuario.id,
      iD_CUENTA_GASTO: null,
      iD_CENTRO_COSTO: null,
      iD_PROVEEDOR: null,
      modificadO_POR: null,
      fecha: new Date(),
      fechA_INICIAL: this.controlGastosService.fechaInicioS,
      fechA_FINAL: this.controlGastosService.fechaFinS,
      identificador: null,
      centrO_COSTOS: this.usuariosCentroCostosService.centroCosto.centrO_COSTO,
      cuentA_CONTABLE: null,
      moneda: this.gastosSinAnticipoService.periodo.moneda,
      referencia: null,
      proveedor: '',
      emisor: null,
      numero: null,
      comprobantE_PAGO: null,
      justificacion: 'justificacion',
      descripcion: null,
      adjunto: null,
      monto: null,
      porcentajeiva: null,
      montoiva: null,
      estado: 'I',
      observaciones: 'observaciones',
      iD_METODO_DE_PAGO: null,
      metodO_DE_PAGO: 'T',
      iD_TIPO_LIMITE: 'E',
      iD_TIPO_FACTURA: 'G',
      iD_CATEGORIA_LIMITE: 'G',
      porcentajE_DESCUENTO: 0,
      montO_DESCUENTO: null,
      porcentajE_IMPUESTO_SERVICIO: 0,
      montO_IMPUESTO_SERVICIO: null,
      total: null,
    };
    this.readonly = true;
    this.sucursales = [];
    this.tiposGastos = [];
    this.proveedores = [];
    this.limiteGeneral = 0;
    this.porcentajeTolerancia = 0;
    this.centrosDeCostos = [];
    this.mostrarCentros = false;
    this.proveedor = null;
    this.tarjetas = [];
    this.proveedoresDB = [];
    this.listaDeLimites = [];
    this.tarjeta = null;
    this.tiempo = '';
    this.tiposGastosService.tipo = null;
    this.gestorArchivosService.resetMedia();
  }

  async tiposGastosModal() {
    const sucursal = this.usuariosService.usuario.iD_SUCURSAL;
    await this.tiposGastosService.tiposGastosModal(sucursal);
    this.cargarTarjetas();

    if (this.tiposGastosService.tipo) {
      this.limiteGeneral = 0;
      this.porcentajeTolerancia = 0;

      const proveedores =
        await this.proveedoresService.syncGetProveedoresByIdGastoToPromise(
          this.tiposGastosService.tipo.gasto
        );
      for (const proveedor of proveedores) {
        const find = this.proveedoresDB.find(
          (p) => proveedor.iD_PROVEEDOR === p.id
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

  async cargarTarjetas() {
    this.tarjetas = [];
    const tarjetas =
      await this.tarjetasService.syncGetTarjetasByIdUsuarioToPromise(
        this.usuariosService.usuario.id
      );

    const now = new Date();
    const currentDay = now.getDay(); // 0 (Sunday) to 6 (Saturday)
    console.log('currentDay:', currentDay);
    const currentHour = now.getHours(); // 0 - 23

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
        console.log('Checking tarjeta:', tarjeta.id, 'Horarios:', horarios);

        // 🔥 Filter ONLY for today's horarios
        const horariosDeHoy = horarios.filter(
          (horario) => horario.dia === currentDay
        );

        // 🔥 Ensure at least one horario for today is valid
        const horarioValido = horariosDeHoy.some(
          (horario) =>
            horario.estado === true &&
            horario.horA_INICIO <= currentHour &&
            currentHour <= horario.horA_FIN
        );

        if (horarioValido) {
          this.tarjetas.push(tarjeta);
          console.log(`✅ Tarjeta ${tarjeta.id} pushed`);

        } else {
          console.log(`❌ Tarjeta ${tarjeta.id} NOT pushed`);
        }
      }
    }

    if(this.tarjetas.length > 0){
          console.log(this.tarjetas,'tarjetas');
           this.nuevoGasto.iD_METODO_DE_PAGO = this.tarjetas[0].id;
           this.tarjeta = this.tarjetas[0];
    }
  }

  async cargarCentrosDeCosto() {
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.gastosSinAnticipoService.periodo.iD_SUCURSAL
      );
    this.centrosDeCostos = this.centrosDeCostos.concat(
      centrosCostosSucursales,
      this.usuariosCentroCostosService.centrosCostosUsuario,
      this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento
    );
if( this.centrosDeCostos.length > 0){
   this.nuevoGasto.centrO_COSTOS = this.centrosDeCostos[0].centrO_COSTO;
}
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

  registrarGasto() {
    if (
      !this.nuevoGasto.referencia ||
      !this.nuevoGasto.monto ||
      !this.nuevoGasto.proveedor ||
      !this.nuevoGasto.centrO_COSTOS
    ) {
      this.usuariosService.presentAlert(
        environment.appName,
        'Todos los campos son requeridos!..'
      );
      return;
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
    console.log('nuevoGasto', this.nuevoGasto);

    this.alertasService.presentaLoading('Guardando cambios...');
    this.nuevoGasto.iD_CUENTA_GASTO = this.tiposGastosService.tipo.gasto;
    const identificador =
      this.controlGastosService.fechaInicioMes.split('T')[0] +
      this.controlGastosService.fechaFinMes.split('T')[0];
    this.nuevoGasto.identificador = identificador;
    if (this.gestorImagenesService.images.length > 0) {
      this.nuevoGasto.adjunto = this.gestorImagenesService.images[0].fileName;
    }
    this.gastosSinAnticipoService
      .postGastoSinAnticipo([this.nuevoGasto])
      .subscribe(
        async (resp) => {
          this.gestorArchivosService.enviarArchivos(resp[0].id, 'GSAL');
          this.alertasService.loadingDissmiss();
          this.usuariosService.presentAlert(
            environment.appName,
            'Gasto Registrado'
          );
          if (this.tarjeta) {
            this.tarjeta.saldo = this.tarjeta.saldo - this.nuevoGasto.total;
            await this.tarjetasService.syncPutTarjetaToPromise(this.tarjeta);
          }
          this.modalCtrl.dismiss({ check: true });
        },
        (error) => {
          this.alertasService.loadingDissmiss();
          this.usuariosService.presentAlert(
            environment.appName,
            'Lo Sentimos algo salio mal..'
          );
        }
      );
  }

  cerrarModal() {
    this.modalCtrl.dismiss();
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

  regresar() {
    this.modalCtrl.dismiss();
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
        this.servicioCompartidoService.periodoActual.fechA_INICIAL,
        this.servicioCompartidoService.periodoActual.fechA_FINAL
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

  formaPagoSeleccionada($event) {
    this.nuevoGasto.monto = 0;
    this.nuevoGasto.iD_METODO_DE_PAGO = null;
  }

  tarjetaSeleccionada($event) {
    const tarjeta = this.tarjetas.find((t) => t.id === $event.detail.value);
    this.tarjeta = tarjeta;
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
