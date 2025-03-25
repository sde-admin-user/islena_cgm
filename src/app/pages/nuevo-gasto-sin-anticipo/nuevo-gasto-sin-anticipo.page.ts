import {
  Component,
  Input,
  ChangeDetectorRef,
  ViewChildren,
} from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { anticiposLineasView } from 'src/app/models/anticiposLineasView';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { GastoConAnticipo } from 'src/app/models/gastoConAnticipo';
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

@Component({
  selector: 'app-nuevo-gasto-sin-anticipo',
  templateUrl: './nuevo-gasto-sin-anticipo.page.html',
  styleUrls: ['./nuevo-gasto-sin-anticipo.page.scss'],
})
export class NuevoGastoSinAnticipoPage {
  @Input() anticipo: anticiposLineasView;
  @Input() gastoConAnticipo: GastoConAnticipo;
  @ViewChildren('input') input: Input | any;
  @ViewChildren('label') label: Input | any;
  readonly = true;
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
    justificacion: 'justificacion',
    descripcion: null,
    adjunto: null,
    monto: null,
    porcentajeiva: null,
    montoiva: null,
    estado: 'I',
    observaciones: 'observaciones',
    iD_METODO_DE_PAGO: null,
    metodO_DE_PAGO: 'E',
    iD_TIPO_LIMITE: 'E',
    iD_TIPO_FACTURA: 'G',
    iD_CATEGORIA_LIMITE: 'G',
  };
  sucursales = [];

  tiposGastos: any[] = [];
  proveedores: any[] = [];

  limiteGeneral = 0;
  porcentajeTolerancia = 0;

  limitesGenerales = [];
  limitesPorUsuario = [];
  limitesMultiples: any[] = [];

  tiempo: '';
  centrosDeCostos: any[] = [];
  mostrarCentros = false;
  proveedor: any = null;
  tarjetas: any[] = [];
  proveedoresDB: any[] = [];
  listaDeLimites: any[] = [];
  tarjeta = null;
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
    public horariosTarjetasService: HorarioTarjetasService
  ) {}
  ionViewWillEnter() {
    this.gestorArchivosService.files = [];
    this.cargarSucursales();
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
          const find = this.proveedoresDB.find((p) => proveedor.iD_PROVEEDOR === p.id);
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
    const tarjetas = await this.tarjetasService.syncGetTarjetasByIdUsuarioToPromise(
        this.usuariosService.usuario.id
    );

    const now = new Date();
    const currentDay = now.getDay(); // 0 (Sunday) to 6 (Saturday)
    console.log('currentDay:', currentDay);
    const currentHour = now.getHours(); // 0 - 23

    for (const tarjeta of tarjetas) {
        const tiposDeGastos = await this.tiposGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(
            tarjeta.id
        );

        const find = tiposDeGastos.find(
            (t) => t.iD_TIPO_GASTO === this.tiposGastosService.tipo.gasto
        );

        if (find && tarjeta.estado) {
            const horarios = await this.horariosTarjetasService.syncGetHorarioTarjetaToPromise(tarjeta.id);
            console.log('Checking tarjeta:', tarjeta.id, 'Horarios:', horarios);

            // 🔥 Filter ONLY for today's horarios
            const horariosDeHoy = horarios.filter(horario => horario.dia === currentDay);

            // 🔥 Ensure at least one horario for today is valid
            const horarioValido = horariosDeHoy.some(horario =>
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

  registrarGasto() {
    if (
      !this.nuevoGasto.referencia ||
      !this.nuevoGasto.monto ||
      !this.nuevoGasto.proveedor
    ) {
      this.usuariosService.presentAlert(
        environment.appName,
        'Todos los campos son requeridos!..'
      );
      return;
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
          this.tarjeta.saldo  = this.tarjeta.saldo - this.nuevoGasto.monto;
          await this.tarjetasService.syncPutTarjetaToPromise(this.tarjeta);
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

  adjuntarImagen22() {
    this.gestorArchivosService.seleccionarArchivo().then((resp) => {
      this.changeDetector.detectChanges();
    });
  }

  calcularMonto() {
    if (!this.tiposGastosService.tipo) {
      return;
    }

    this.nuevoGasto.porcentajeiva = 0;
    this.nuevoGasto.montoiva = 0;
    if (this.tarjeta && this.tarjeta.saldo < this.nuevoGasto.monto) {
      this.alertasService.message(environment.appName, 'El monto excede el saldo de la tarjeta');

      setTimeout(() => {
        this.nuevoGasto.monto = 0;  // Reset monto instead of montoiva
        this.nuevoGasto.montoiva = 0;
      }, 100);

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

      if (this.nuevoGasto.monto > limiteAjustado) {
        setTimeout(() => {
          this.nuevoGasto.monto = 0;
          this.nuevoGasto.porcentajeiva = 0;
          this.nuevoGasto.montoiva = 0;
        }, 100);

        this.alertasService.message(
          environment.appName,
          `El monto excede el límite permitido de ${limiteAjustado.toFixed(2)}.`
        );
        return;
      }
    }
  }

  limitesUsuario($event) {
    const limite = $event.detail.value;
    this.limiteGeneral = limite.montO_LIMITE;
    this.porcentajeTolerancia = limite.porcentajE_TOLERANCIA;
  }
  limiteMultiple($event) {
    const limite = $event.detail.value;
    this.limiteGeneral = limite.montO_LIMITE;
    this.porcentajeTolerancia = limite.porcentajE_TOLERANCIA;
  }

  async proveedorSeleccionadoww(event: any) {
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
  async cargarListaDeLimites() {
    this.listaDeLimites = [];

    const limites =
      await this.limitesService.syncGetLimiteCuentasGastosByIdGastoToPromise(
        this.tiposGastosService.tipo.gasto
      );

    if (!limites || limites.length === 0) return;

    const { iD_DEPARTAMENTO, id } = this.usuariosService.usuario;
    const { iD_PROVEEDOR } = this.nuevoGasto;

    this.listaDeLimites = limites.filter(
      (limite) =>
        (limite.iD_TIPO_GASTO &&
          !limite.iD_DEPARTAMENTO &&
          !limite.iD_PROVEEDOR) ||
        limite.iD_DEPARTAMENTO === iD_DEPARTAMENTO ||
        limite.iD_PROVEEDOR === iD_PROVEEDOR ||
        limite.iD_USUARIO === id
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

  adjuntarImagen() {
    this.gestorArchivosService
      .seleccionarArchivo()
      .then((numeroConsecutivo) => {
        this.changeDetector.detectChanges();
        if (numeroConsecutivo) {
          this.nuevoGasto.referencia = numeroConsecutivo;
        }
      });
  }

  eliminarAdjunto(index) {
    this.gestorArchivosService.files.splice(index, 1);
  }
  formaPagoSeleccionada($event){
    this.nuevoGasto.monto = 0;
    this.nuevoGasto.iD_METODO_DE_PAGO = null;
  }
  tarjetaSeleccionada($event){
    const tarjeta   =  this.tarjetas.find(t => t.id === $event.detail.value);
    this.tarjeta = tarjeta;
    console.log('tarjeta', tarjeta);
  }
}
