import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { ModalController, PopoverController } from '@ionic/angular';
import { GastoConAnticipo } from 'src/app/models/gastoConAnticipo';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { TiposGastos } from 'src/app/models/tiposGastos';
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

@Component({
  selector: 'app-editar-gasto',
  templateUrl: './editar-gasto.page.html',
  styleUrls: ['./editar-gasto.page.scss'],
})
export class EditarGastoPage implements OnInit {
  @Input() nuevoGasto: GastoConAnticipo;
  montoAnterior = 0;
  restanteAnterior = 0;
  @Input() tipo: TiposGastos;
  file = null;
  readonly = true;
  tipoGasto: any;
  tiposGastos: any[] = [];
  proveedores: any[] = [];
  limiteGeneral = 0;
  porcentajeTolerancia = 0;

  limitesGenerales = [];
  limitesPorUsuario = [];
  limitesMultiples: any[] = [];
  adjuntos: any[] = [];

  centrosDeCostos: any[] = [];
  mostrarCentros = true;
  proveedor: any = null;
  comentarios: any[] = [];
  tabActual = 'G'; // G / C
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
    public comentatiosProcesosService: ComentariosProcesosService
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
    this.cargarCentrosDeCosto();
    this.cargarAdjuntos();
    this.cargarComentarios();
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
      !this.nuevoGasto.descripcion
    ) {
      return this.usuariosService.presentAlert(
        environment.appName,
        'Todos los campos son requeridos!..'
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
      (this.nuevoGasto.monto > this.anticiposService.vistaAnticipo.restante &&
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
      this.anticiposService.vistaAnticipo.id
    );
    const anticipo = anticipos[0];
    anticipo.utilizado -= this.montoAnterior;
    anticipo.utilizado += this.nuevoGasto.monto;

    anticipo.restante = anticipo.monto - anticipo.utilizado;

    const lineas = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
      this.anticiposService.vistaAnticipo.iD_LINEA
    );
    await this.anticiposService.syncPutAnticipoToPromise(anticipo);
    const linea = lineas[0];
    linea.utilizado -= this.montoAnterior;
    linea.utilizado += this.nuevoGasto.monto;
    linea.restante = linea.monto - linea.utilizado;

    this.anticiposService.vistaAnticipo.utilizado -= this.montoAnterior;
    this.anticiposService.vistaAnticipo.utilizado += this.nuevoGasto.monto;

    this.anticiposService.vistaAnticipo.restante =
      linea.monto - linea.utilizado;
    await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
    this.regresar();
    this.alertasService.loadingDissmiss();
    this.alertasService.message(environment.appName, 'Gasto Actualizado!.');
  }
  adjuntarImagen() {
    this.gestorArchivosService
      .seleccionarArchivo()
      .then(async (numeroConsecutivo) => {
        this.changeDetector.detectChanges();
        await this.gestorArchivosService.enviarArchivos(
          this.nuevoGasto.id,
          'GAL'
        );
        this.cargarAdjuntos();
      });
  }

  adjuntarImagen22() {
    this.gestorArchivosService.seleccionarArchivo().then(async (resp) => {
      this.changeDetector.detectChanges();
      await this.gestorArchivosService.enviarArchivos(
        this.nuevoGasto.id,
        'GSL'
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
        this.anticiposService.vistaAnticipo.fechA_INICIAL
      );
      fechaInicial.setHours(0, 0, 0, 0);
      const fechaCorte = new Date(
        this.anticiposService.vistaAnticipo.fechA_FINAL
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

  // Convert percentage to money
  moneyToPercentage($event) {
    this.nuevoGasto.porcentajeiva =
      ($event.detail.value * 100) / this.nuevoGasto.monto;
  }
  percentageToMoney($event) {
    this.nuevoGasto.montoiva =
      ($event.detail.value / 100) * this.nuevoGasto.monto;
  }

  async deleteGastoConAnticipo() {
    this.alertasService.presentaLoading('Eliminando Gasto!');
    const anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(
      this.anticiposService.vistaAnticipo.id
    );
    const anticipo = anticipos[0];

    anticipo.utilizado -= this.nuevoGasto.monto;
    anticipo.restante = anticipo.monto - anticipo.utilizado;

    const lineas = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
      this.anticiposService.vistaAnticipo.iD_LINEA
    );
    await this.anticiposService.syncPutAnticipoToPromise(anticipo);
    const linea = lineas[0];
    linea.utilizado -= this.nuevoGasto.monto;
    linea.restante = linea.monto - linea.utilizado;
    this.anticiposService.vistaAnticipo.utilizado -= this.nuevoGasto.monto;

    this.anticiposService.vistaAnticipo.restante =
      linea.monto - linea.utilizado;

    await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
    this.gastosConAnticipoService.syncDeleteGastoConAnticipoToPromise(
      this.nuevoGasto.id
    );
    this.controlGastosService.accionGasto = true;
    this.alertasService.loadingDissmiss();
    this.modalCtrl.dismiss(true);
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

    // Si limiteGeneral <= 0, el monto se permite sin restricciones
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
  async cargarCentrosDeCosto() {
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.anticiposService.anticipo.iD_SUCURSAL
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

  openTab(tab){
    this.tabActual =  tab;
  }


      async mostrarComentarios() {

        const modal = await this.modalCtrl.create({
          component: ComentariosPage,
          componentProps: {
           id:       this.nuevoGasto.id,
           proceso: 'GAL'
          },
          mode: 'ios',
        });
        await modal.present();
        const { data } = await modal.onDidDismiss();
        this.cargarComentarios();
      }
}
