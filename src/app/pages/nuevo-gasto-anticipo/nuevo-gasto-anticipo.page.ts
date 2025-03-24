import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { anticiposLineasView } from 'src/app/models/anticiposLineasView';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { TiposGastos } from 'src/app/models/tiposGastos';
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
@Component({
  selector: 'app-nuevo-gasto-anticipo',
  templateUrl: './nuevo-gasto-anticipo.page.html',
  styleUrls: ['./nuevo-gasto-anticipo.page.scss'],
})
export class NuevoGastoAnticipoPage implements OnInit {
  @Input() tipoGasto: TiposGastos;
  @Input() anticipo: anticiposLineasView;
  tipo: TiposGastos;
  file = null;
  items: number[] = new Array(1);
  focused = false;
  nuevoGasto: GastoConAnticipo = {
    id: null,
    iD_LINEA_ANTICIPO: this.anticiposService.vistaAnticipo.iD_LINEA,
    iD_CUENTA_GASTO: null,
    iD_CENTRO_COSTO: null,
    iD_PROVEEDOR: null,
    iD_TIPO_FACTURA:"G",
    fecha: new Date(),
    tarjeta: false,
    excedente: false,
    usuario: this.usuariosService.usuario.usuario,
    referencia: null,
    centrO_COSTOS: null,
    cuentA_CONTABLE: null,
    proveedor: null,
    justificacion: null,
    descripcion: null,
    adjunto: null,
    monto: 0,
    porcentajeiva: 0,
    montoiva: 0,
    estado: 'I',
    observaciones: null,
  };
  tiempo: '';
  readonly = true;
  tiposGastos: any[] = [];
  proveedores: any[] = [];

  limiteGeneral = 0;
  porcentajeTolerancia = 0;

  limitesGenerales = [];
  limitesPorUsuario = [];
  limitesMultiples: any[] = [];
  centrosDeCostos: any[] = [];
  mostrarCentros = false;
  proveedor: any = null;
  proveedoresDB: any[]=[];
  listaDeLimites: any[]=[];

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
    public changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
    this.cargarCentrosDeCosto();
    this.cargarProveedoresDB();
  }
 async  cargarProveedoresDB(){
this.proveedoresDB = await this.proveedoresService.syncGetProveedoresToPromise();
console.log('proveedores DB', this.proveedoresDB)
  }
  async cargarCentrosDeCosto() {
    this.centrosDeCostos = [];
    let centrosCostosSucursales = [];
    centrosCostosSucursales =
      await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'S',
        this.anticiposService.anticipo.iD_SUCURSAL
      );
    this.centrosDeCostos = this.centrosDeCostos.concat(
      centrosCostosSucursales,
      this.usuariosCentroCostosService.centrosCostosUsuario,
      this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento
    );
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
              this.anticiposService.vistaAnticipo.restante;
            const monto = this.nuevoGasto.monto - montoExcedente;

            const anticipos =
              await this.anticiposService.syncGetUsuarioAnticipoBYId(
                this.anticiposService.vistaAnticipo.id
              );
            const anticipo = anticipos[0];
            anticipo.excedente = anticipo.excedente + montoExcedente;
            anticipo.lineaS_EXCEDENTE += 1;
            const lineaAnticipos =
              await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
                this.anticiposService.vistaAnticipo.iD_LINEA
              );
            const lineaAnticipo = lineaAnticipos[0];
            lineaAnticipo.restante = 0;
            lineaAnticipo.utilizado = lineaAnticipo.monto;
            lineaAnticipo.excedente = lineaAnticipo.excedente + montoExcedente;
            // Actualizar Excedente linea Anticipo
            this.nuevoGasto.excedente = true;
            this.nuevoGasto.iD_CUENTA_GASTO =
              this.tiposGastosService.tipo.gasto;
            this.anticiposService.vistaAnticipo.restante = 0;
            this.anticiposService.vistaAnticipo.utilizado =
              this.anticiposService.vistaAnticipo.monto -
              this.anticiposService.vistaAnticipo.restante;
            this.anticiposService.vistaAnticipo.excedente += montoExcedente;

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
  // Convert money to percentage

  async registrarGasto() {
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

    if (this.nuevoGasto.monto > this.anticiposService.vistaAnticipo.restante) {
      return this.registrarExcedente();
    }
    this.alertasService.presentaLoading('Guardando cambios...');
    this.nuevoGasto.iD_CUENTA_GASTO = this.tiposGastosService.tipo.gasto;
    const anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(
      this.anticiposService.vistaAnticipo.id
    );
    const anticipo = anticipos[0];
    const lineaAnticipos =
      await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
        this.anticiposService.vistaAnticipo.iD_LINEA
      );

    const lineaAnticipo = lineaAnticipos[0];

    // anticipo
    anticipo.restante -= this.nuevoGasto.monto;
    anticipo.utilizado = anticipo.monto - anticipo.restante;

    // linea

    lineaAnticipo.restante -= this.nuevoGasto.monto;
    lineaAnticipo.utilizado = lineaAnticipo.monto - lineaAnticipo.restante;

    // anticipo vista

    this.anticiposService.vistaAnticipo.restante -= this.nuevoGasto.monto;
    this.anticiposService.vistaAnticipo.utilizado =
      this.anticiposService.vistaAnticipo.monto -
      this.anticiposService.vistaAnticipo.restante;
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
          this.modalCtrl.dismiss({ check: true });
        },
        (error) => {
          this.usuariosService.loadingDissmiss();
          this.usuariosService.presentAlert(
            environment.appName,
            'ERROR sincronizando con la BD...!!!'
          );
        }
      );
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
        return this.usuariosService.presentAlert(
          environment.appName,
          'La fecha no pude ser mayor que la fecha de corte.'
        );
      }
      if (nuevaFecha.getTime() < fechaInicial.getTime()) {
        return this.usuariosService.presentAlert(
          environment.appName,
          'La fecha no pude ser menor que la fecha de inicial.'
        );
      }

      this.nuevoGasto.fecha = nuevaFecha;
      this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
    }
  }

  regresar() {
    this.modalCtrl.dismiss();
  }

  async tiposGastosModal() {
    const compania = this.usuariosCentroCostosService.centroCosto.coD_COMPANIA;

    await this.tiposGastosService.tiposGastosModal(compania);

    if (this.tiposGastosService.tipo) {
      this.limiteGeneral = 0;
      this.porcentajeTolerancia = 0;

      const proveedores =
        await this.proveedoresService.syncGetProveedoresByIdGastoToPromise(
          this.tiposGastosService.tipo.gasto
        );
       for( let  i = 0; i <  proveedores.length; i++){
        let find =  this.proveedoresDB.find( p =>  proveedores[i].iD_PROVEEDOR ===  p.id );
        if(find){
          this.proveedores.push(find)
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

    if (!limites || limites.length === 0) return;

    const { iD_DEPARTAMENTO, id } = this.usuariosService.usuario;
    const { iD_PROVEEDOR } = this.nuevoGasto;

    this.listaDeLimites = limites.filter(limite =>
      (limite.iD_TIPO_GASTO && !limite.iD_DEPARTAMENTO && !limite.iD_PROVEEDOR) ||
      (limite.iD_DEPARTAMENTO === iD_DEPARTAMENTO) ||
      (limite.iD_PROVEEDOR === iD_PROVEEDOR) ||
      (limite.iD_USUARIO === id)
    );
  }

  calcularMonto() {
    if (!this.tiposGastosService.tipo) {
      return;
    }

    this.nuevoGasto.porcentajeiva = 0;
    this.nuevoGasto.montoiva = 0;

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
    this.gestorArchivosService.seleccionarArchivo().then((numeroConsecutivo) => {
      this.changeDetector.detectChanges();
      if (numeroConsecutivo) {
        this.nuevoGasto.referencia = numeroConsecutivo;
      }
    });
  }


  eliminarAdjunto(index){
    this.gestorArchivosService.files.splice( index, 1);
  }
  adjuntarImagen2() {
    this.gestorArchivosService.seleccionarArchivo().then((resp) => {
      this.changeDetector.detectChanges();

    });
  }
}
