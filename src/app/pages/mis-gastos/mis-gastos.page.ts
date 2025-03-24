import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { ListaAnticiposPage } from '../lista-anticipos/lista-anticipos.page';
import { NuevoGastoSinAnticipoPage } from '../nuevo-gasto-sin-anticipo/nuevo-gasto-sin-anticipo.page';
import { NuevoGastoAnticipoPage } from '../nuevo-gasto-anticipo/nuevo-gasto-anticipo.page';
import { LiquidacionesPage } from '../liquidaciones/liquidaciones.page';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { environment } from 'src/environments/environment';
import { ListaPeriodosPage } from '../lista-periodos/lista-periodos.page';
interface Gastos {
  id: number;
  imagen: string;
  tipo: string;
  descripcion: string;
  totalColones: number;
  totalDolares: number;
  gastos: any[];
}
@Component({
  selector: 'app-mis-gastos',
  templateUrl: './mis-gastos.page.html',
  styleUrls: ['./mis-gastos.page.scss'],
})
export class MisGastosPage {
  vacio = true;
  listo: boolean;
  tab = 'GA'; // GA - GSA
  mostrarButtonAgregar =  false;
  constructor(
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public popOverCtrl: PopoverController,
    public anticiposService: AnticiposService,
    public router: Router,
    public popOverController: PopoverController,
    public tiposGastosService: TiposGastosService,
    public alertCtrl: AlertController,
    public controlGastosService: ControlGastosService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public tipoGastosService: TiposGastosService,
    public changeDetector: ChangeDetectorRef,
    public usuariosCentroCostosService: UsuarioCentrosCostosService,
    public cuentasGastosService: CuentasGastosService
  ) {}

  async ionViewWillEnter() {
    this.mostrarButtonAgregar =  false;
    await this.controlGastosService.limpiarDatosIniciales();
    if(this.gastosSinAnticipoService.periodo){
      this.tab = 'GSA';

      if(!this.gastosSinAnticipoService.periodo){
        this.mostrarButtonAgregar = false;
      }else {
        this.mostrarButtonAgregar = true;
      }
      this.gastosSinAnticipo();
    }
  }

  selectTab(tab) {
    this.tab = tab;
  }
  async gastosAnticipo(data?) {
    this.controlGastosService.gastoSinAnticipo = false;
    if (data) {
     if(data.anticipo){
      this.anticiposService.anticipo = data.anticipo;
     }
     if(data.vistaAnticipo){
      this.anticiposService.vistaAnticipo = data.vistaAnticipo;
     }

      await this.syncTiposGastos();
    }
  }

  async gastosSinAnticipo() {
    await this.controlGastosService.limpiarDatos();
    this.controlGastosService.gastoSinAnticipo = true;
    console.log('petriodo', this.gastosSinAnticipoService.periodo)
    await this.syncTiposGastos();
  }

  async listaAnticipos() {
    const modal = await this.modalCtrl.create({
      component: ListaAnticiposPage,
      mode: 'ios',
      initialBreakpoint: 0.55,
      breakpoints: [0, 0.25, 0.5, 0.75],
    });

    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.gastosAnticipo(data);
    }
  }

  async listaPeriodos() {
    const modal = await this.modalCtrl.create({
      component: ListaPeriodosPage,
      mode: 'ios',
      initialBreakpoint: 0.55,
      breakpoints: [0, 0.25, 0.5, 0.75],
    });

    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
    this.gastosSinAnticipo();
    }
  }



  async syncTiposGastos() {
    const cuentasGastos = [...this.cuentasGastosService.cuentasGastos]; // Clone the array to avoid mutation issues
    this.controlGastosService.gastos = [];
    for (let indexT = 0; indexT < cuentasGastos.length; indexT++) {
      const tipo = cuentasGastos[indexT];

      if (!tipo || !tipo.cuentA_ID) {
        console.warn(`Skipping invalid entry at index ${indexT}`, tipo);
        continue;
      }

      // Find the index of the current item based on cuentA_ID
      const index = cuentasGastos.findIndex(
        (e) => e.cuentA_ID === tipo.cuentA_ID
      );

      console.log(
        `Expected indexT: ${indexT}, Found index: ${index}, cuentA_ID: ${tipo.cuentA_ID}`
      );

      // Ensure the found index matches the iteration index
      if (index !== indexT) {
        console.error(
          `Index mismatch! Expected ${indexT} but found ${index} for cuentA_ID: ${tipo.cuentA_ID}`
        );
      }

      if (index === -1) {
        continue;
      }

      const gasto: Gastos = {
        id: tipo.cuentA_ID,
        imagen: tipo.imagen,
        tipo: tipo.iD_TIPO_GASTO,
        descripcion: cuentasGastos[index]?.nombrE_GASTO || 'Sin descripción',
        totalColones: 0,
        totalDolares: 0,
        gastos: [],
      };

      const i = this.controlGastosService.gastos.findIndex(
        (v) => v.tipo === tipo.iD_TIPO_GASTO
      );
      console.log('iiiii', i);

      if (i < 0) {
        this.controlGastosService.gastos.push(gasto);
      }
    }
    this.mostrarButtonAgregar =  true;
    await this.controlGastosService.sincronizarGastos();
  }

  async liquidaciones() {
    const modal = await this.modalCtrl.create({
      component: LiquidacionesPage,
      mode: 'md',
      cssClass: 'ui-modal',
    });

    modal.present();
    const { data } = await modal.onDidDismiss();

    if (this.anticiposService.vistaAnticipo) {
      this.controlGastosService.limpiarDatosAnticipo();
      this.gastosAnticipo();
    } else {
      this.gastosSinAnticipo();
    }
  }

  async limpiarDatos() {
    const alert = await this.alertCtrl.create({
      header: environment.appName,
      subHeader: '¿Desea limpiar los datos?',
      mode: 'ios',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
        {
          text: 'Confirmar',
          role: 'confirm',
          handler: async () => {
            this.mostrarButtonAgregar =  false;
            this.gastosSinAnticipoService.periodo = null;
            localStorage.removeItem('periodo');
            this.gastosSinAnticipoService.usuarioPeriodo = null;
            localStorage.removeItem('usuarioPeriodo');
            await this.controlGastosService.limpiarDatosIniciales();
            this.changeDetector.detectChanges();
          },
        },
      ],
    });

    await alert.present();
  }
  menu() {
    if (this.tab === 'GA') {
      this.listaAnticipos();
    } else {
      this.listaPeriodos();
    }
  }

  async nuevoGasto() {
    this.tiposGastosService.tipo = null;

    if (this.anticiposService.vistaAnticipo) {
      await this.nuevoGastoAnticipo();
    } else {
      await this.nuevoGastoSinAnticipo();
    }
  }

  async nuevoGastoAnticipo() {
    if (!this.anticiposService.vistaAnticipo.id) {
      return this.alertasService.message(
        environment.appName,
        'Selecciona un anticipo para continuar..'
      );
    }
    if (this.anticiposService.vistaAnticipo.restante <= 0) {
      return this.alertasService.message(
        environment.appName,
        'Fondos Insuficientes!..'
      );
    }
    const modal = await this.modalCtrl.create({
      component: NuevoGastoAnticipoPage,
      cssClass: 'ui-modal',
      componentProps: {
        anticipo: this.anticiposService.vistaAnticipo,
      },
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
  if(data){

    this.gastosAnticipo(data);
  }
  }

  async nuevoGastoSinAnticipo() {
    if (this.tiposGastosService.tiposGastos.length === 0) {
      this.tipoGastosService.tiposGastos = await this.tiposGastosService
        .getTiposGastos()
        .toPromise();
    }
    const modal = await this.modalCtrl.create({
      component: NuevoGastoSinAnticipoPage,
      cssClass: 'ui-modal',
      componentProps: {
        anticipo: this.anticiposService.vistaAnticipo,
      },
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      await this.gastosSinAnticipo();
    }
  }
}
