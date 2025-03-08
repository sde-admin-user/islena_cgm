import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { UsuarioCentroCosto } from 'src/app/models/usuarioCentroCosto';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { AgregarCentroCostoPage } from '../agregar-centro-costo/agregar-centro-costo.page';

@Component({
  selector: 'app-centro-costo',
  templateUrl: './centro-costo.page.html',
  styleUrls: ['./centro-costo.page.scss'],
})
export class CentroCostoPage implements OnInit {
centrosCostos:UsuarioCentroCosto[] = [];
  constructor(
 public modalCtrl:ModalController,
 public usuariosService:UsuariosService,
 public usuariosCentroCostosService:UsuarioCentrosCostosService,
 public alertasService:AlertasService   
  ) { }

  ngOnInit() {
 this.cargarDatos();
  }
  cargarDatos(){
    this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(this.usuariosService.usuario.usuario).then((data:UsuarioCentroCosto[])=>{
      this.centrosCostos = data;
      data.forEach((centro:UsuarioCentroCosto)=>{
        if(centro.principal){
          this.usuariosCentroCostosService.centroCosto = centro;
        }
      })
      
          })
  }
  regresar(){
     this.modalCtrl.dismiss();
  }
  principal (item: UsuarioCentroCosto){

    // this.usuariosService.usuario.centrO_COSTO = item.centrO_COSTO;
    // this.usuariosService.usuario.coD_COMPANIA = item.coD_COMPANIA;
    // console.log(this.usuariosService.usuario,'usuario')
    // this.usuariosService.syncPutUsuarioPromise(this.usuariosService.usuario).then((data:any)=>{
    //   this.usuariosService.usuario = data;
    //   localStorage.removeItem('d1Usuario');
    //   localStorage.setItem('d1Usuario', JSON.stringify(this.usuariosService.usuario));
 
    // })


   this.centrosCostos.forEach((centro:UsuarioCentroCosto, index)=>{
    centro.principal = false;
    if(centro.id == item.id) item.principal = true;
    this.usuariosCentroCostosService.syncPutUsuarioCentroCostoToPromise( centro.id == item.id ? item : centro).then((data:any)=>{
 if(index == this.centrosCostos.length - 1)  {
  this.cargarDatos();
  this.alertasService.message('SD1 Móvil', 'Se actualizo el centro de costo principal');
 }
     
    })
   })

  }
  deleteItem(item: UsuarioCentroCosto) {
    if(item.principal) return  this.alertasService.message('SD1 Móvil', 'No se puede eliminar el centro de costo principal.');
    this.usuariosCentroCostosService.syncDeleteUsuarioCentroCostoToPromise(item.id).then((data:any)=>{
      this.alertasService.message('SD1 Móvil', 'Se elimino el centro de costo');
      this.cargarDatos();
    })
    
  }
 
  async AgregarCentros() {
 
    const modal = await this.modalCtrl.create({
      component: AgregarCentroCostoPage,
      cssClass: 'ui-modal',
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.cargarDatos();
    
    }
  
  }

}
