import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { GastoSinAnticipo } from 'src/app/models/gastoSinAnticipo';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { TiposGastos } from 'src/app/models/tiposGastos';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { ModalController, PopoverController } from '@ionic/angular';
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

  limitesGenerales = [];
  limitesPorUsuario = [];
  limitesMultiples: any[] = [];

  tiempo: '';
  centrosDeCostos: any[] = [];
  mostrarCentros = false;
  proveedor: any = null;

  adjuntos: any[] = [];
  tarjetas: any[] = [];
  tabActual = 'G'; // G / C
 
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
    public horariosTarjetasService: HorarioTarjetasService
  ) {}

  async ionViewWillEnter() {
    console.log('this.nuevoGasto', this.nuevoGasto);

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
if(this.nuevoGasto.metodO_DE_PAGO === 'T'){
  this.cargarTarjetas();
}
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
    if (Number(this.nuevoGasto.monto) <= 0) {
      return this.alertasService.message(
        environment.appName,
        'Lo sentimos el monto debe ser mayor a 0'
      );
    }

    if (this.nuevoGasto.estado !== 'I') {
      this.nuevoGasto.estado = 'P';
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
    this.regresar();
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
    if (!this.gastosSinAnticiposService.periodo.iD_SUCURSAL) {
      return;
    }
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.gastosSinAnticiposService.periodo.iD_SUCURSAL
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
    this.gestorArchivosService
      .seleccionarArchivo()
      .then(async (numeroConsecutivo) => {
        this.changeDetector.detectChanges();
        await this.gestorArchivosService.enviarArchivos(
          this.nuevoGasto.id,
          'GSAL'
        );
        this.cargarAdjuntos();
      });
  }

  calcularMonto() {
    if (!this.tiposGastosService.tipo) {
      return;
    }
    if (!this.nuevoGasto.porcentajeiva) {
      this.nuevoGasto.porcentajeiva = 0;
    }
    if (!this.nuevoGasto.montoiva) {
      this.nuevoGasto.montoiva = 0;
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

  openTab(tab) {
    this.tabActual = tab;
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
        const tiposDeGastos = await this.tiposGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(
          tarjeta.id
        );

        const find = tiposDeGastos.find(
          (t) => t.iD_TIPO_GASTO === this.tiposGastosService.tipo.gasto
        );

        if (find && tarjeta.estado) {
          const horarios =  await this.horariosTarjetasService.syncGetHorarioTarjetaToPromise(tarjeta.id);
          console.log('horarios', horarios);
          this.tarjetas.push(tarjeta);
        }
      }

  }

}
