import {ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ModalController, PopoverController } from '@ionic/angular';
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
import { MostrarGastosPage } from '../mostrar-gastos/mostrar-gastos.page';
import { LiquidacionesPage } from '../liquidaciones/liquidaciones.page';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
interface gastos {
  id: number,
  imagen: string,
  tipo: string,
  descripcion: string,
  totalColones:number,
  totalDolares:number,
  gastos: any[] 
}
@Component({
  selector: 'app-mis-gastos',
  templateUrl: './mis-gastos.page.html',
  styleUrls: ['./mis-gastos.page.scss'],
})
export class MisGastosPage {
  vacio: boolean = true;
  listo: boolean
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
    public usuariosCentroCostosService:UsuarioCentrosCostosService

  ) { }

  async ionViewWillEnter() {
    this.cargarGastos()
  }
 

  async gastosAnticipo(data?){
 
    this.controlGastosService.gastoSinAnticipo = false;
    if(data){
      await this.controlGastosService.limpiarDatosIniciales();
      this.anticiposService.anticipo =  data.anticipo;
      this.anticiposService.vistaAnticipo = data.vistaAnticipo;
      
    } 
     this.syncTiposGastos();
  }

  async gastosSinAnticipo() {
    await this.controlGastosService.limpiarDatosIniciales();
    this.controlGastosService.gastoSinAnticipo = true;
    await this.syncTiposGastos();
  }

  ObjectObject(Object){
 
  return JSON.stringify(Object);
}
  async listaAnticipos() {
    const modal = await this.modalCtrl.create({
      component: ListaAnticiposPage,
      mode: 'ios',
      initialBreakpoint: 0.55,
      breakpoints: [0, 0.25, 0.5, 0.75]
    })

    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data != undefined) {
     this.controlGastosService.limpiarDatos()
     this.gastosAnticipo(data)
    }
  }






  async syncTiposGastos() {
    this.tiposGastosService.getTiposGastos().subscribe(
      resp => {
        this.tiposGastosService.tiposGastos = resp.slice(0);
        this.controlGastosService.tiposGastos = resp.slice(0);
        this.tiposGastosService.tiposGastos.forEach(async (tipo, indexT) => {
          let  index = this.tiposGastosService.tiposGastos.findIndex( e => e.id == tipo.id)
          let gasto :gastos = {
            id:tipo.id,
            imagen:tipo.imagen,
            tipo: tipo.tipo,
            descripcion: this.tiposGastosService.tiposGastos[index].descripcion,
            totalColones: 0,
            totalDolares:0,
            gastos: []
          }
          let i = this.controlGastosService.gastos.findIndex(v => v.tipo == tipo.tipo);
          if (i < 0) {
            this.controlGastosService.gastos.push(gasto)
          }

          if(indexT == this.tiposGastosService.tiposGastos.length -1){
        this.changeDetector.detectChanges();
         await  this.controlGastosService.sincronizarGastos()
         this.changeDetector.detectChanges();
          }
         })
      }
    ), error => {
      this.usuariosService.presentAlert('Error Sincronizando', 'No se ha podido leer los tipos de gastos.!!!');
    }
  }





  async cargarGastos() {
    this.controlGastosService.cargarGRaficos();
    await this.controlGastosService.limpiarDatosIniciales();
  }

  async detalle(tipo: gastos) {
    if(this.tiposGastosService.tiposGastos.length == 0)  this.tipoGastosService.tiposGastos = await this.tiposGastosService.getTiposGastos().toPromise();
 
    if (this.controlGastosService.totalColones == 0 && this.controlGastosService.totalDolares == 0 || !this.anticiposService.vistaAnticipo && !this.controlGastosService.gastoSinAnticipo) return this.alertasService.message('SD1 Móvil', 'No hay gastos que consultar!')

    let modal = await this.modalCtrl.create({
      component: MostrarGastosPage,
      mode: 'ios',
      cssClass: 'ui-modal',
      componentProps: {
        tipo: tipo
      }
    })

    modal.present();
    const { data } = await modal.onDidDismiss();

    if (data != undefined) {
     
    }
    if(this.anticiposService.vistaAnticipo){
      this.controlGastosService.limpiarDatosAnticipo()
      this.gastosAnticipo() 
     }else{
      this.gastosSinAnticipo()
     }
  }

  async liquidaciones() {

 
    if(this.anticiposService.vistaAnticipo && this.anticiposService.vistaAnticipo.coD_COMPANIA != this.usuariosCentroCostosService.centroCosto.coD_COMPANIA) return this.alertasService.message('SD1 Móvil', 'Selecciona la compania correcta para poder liquidar los gastos.')
    let modal = await this.modalCtrl.create({
      component: LiquidacionesPage,
      mode: 'md',
      cssClass: 'ui-modal',
    })

    modal.present();
    const { data } = await modal.onDidDismiss();

   if(this.anticiposService.vistaAnticipo){
    this.controlGastosService.limpiarDatosAnticipo()
    this.gastosAnticipo() 
   }else{
    this.gastosSinAnticipo()
   }
  }

 

  async limpiarDatos() {
    const alert = await this.alertCtrl.create({
      header: 'SDE Móvil',
      subHeader:'¿Desea limpiar los datos?',
      mode:'ios',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
           
          },
        },
        {
          text: 'Confirmar',
          role: 'confirm',
          handler: async () => {
           await  this.controlGastosService.limpiarDatosIniciales();
           this.changeDetector.detectChanges();
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
 
  
}
  async menu() {
    const alert = await this.alertCtrl.create({
      header: 'SDE Móvil',
      subHeader:'Seleccione una opción',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {

          },
        },
        {
          text: 'Continuar',
          role: 'confirm',
          handler: (data) => {
            console.log('data', data)
if(data != undefined){
  console.log(data)
  if(data == 'LA'){
    this.listaAnticipos();
  }else{
    this.gastosSinAnticipo();
  }
}else{
  this.alertasService.message('SD1 Móvil','Seleccione una opción!')
}

          },
        },
      ],
      mode:'ios',
      inputs: [
        {
          label: 'Lista Anticipo',
          type: 'radio',
          value: 'LA',
        },
        {
          label: 'Gastos Sin Anticipo',
          type: 'radio',
          value: 'GS',
        }
      ],
    });

    await alert.present();
  }


  




  async nuevoGasto() {
    this.tiposGastosService.tipo = null;
  
    if (this.anticiposService.vistaAnticipo) {
      await this.nuevoGastoAnticipo()
    }
    else {
      await this.nuevoGastoSinAnticipo()

    }
  }


  async nuevoGastoAnticipo() {

    if (!this.anticiposService.vistaAnticipo.id) {
      return this.alertasService.message('SD1 Móvil', 'Selecciona un anticipo para continuar..')
    }
    console.log('centro 2', this.usuariosCentroCostosService.centroCosto)
    if(this.anticiposService.vistaAnticipo.coD_COMPANIA != this.usuariosCentroCostosService.centroCosto.coD_COMPANIA) return this.alertasService.message('SD1 Móvil', 'Selecciona la compania correcta para proceder.');
    if (this.anticiposService.vistaAnticipo.restante < 0) {
      return this.alertasService.message('SD1 Móvil', 'Fondos Insuficientes!..')
    }
    const modal = await this.modalCtrl.create({
      component: NuevoGastoAnticipoPage,
      cssClass: 'ui-modal',
      componentProps: {
        anticipo: this.anticiposService.vistaAnticipo
      },
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    this.controlGastosService.limpiarDatosAnticipo()
    this.gastosAnticipo()
  
  }
  async nuevoGastoSinAnticipo() {
 if(this.tiposGastosService.tiposGastos.length == 0)  this.tipoGastosService.tiposGastos = await this.tiposGastosService.getTiposGastos().toPromise();
 
    const modal = await this.modalCtrl.create({
      component: NuevoGastoSinAnticipoPage,
      cssClass: 'ui-modal',
      componentProps: {
        anticipo: this.anticiposService.vistaAnticipo
      },
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
if(data != undefined){
  await  this.gastosSinAnticipo();
}
   
  }

 
}
