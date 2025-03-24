import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { UsuariosService } from 'src/app/services/usuarios.service';

import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { UsuarioCentroCosto } from 'src/app/models/usuarioCentroCosto';

@Component({
  selector: 'app-mi-perfil',
  templateUrl: './mi-perfil.page.html',
  styleUrls: ['./mi-perfil.page.scss'],
})
export class MiPerfilPage  {

  constructor(
  public modalCtrl:ModalController,
  public usuariosService:UsuariosService,
  public usuariosCentroCostosService:UsuarioCentrosCostosService
  ) { }
readonly:boolean = true;
  ionViewWillEnter() {
    this.cargarDatos()
  }
  cargarDatos(){
    this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(this.usuariosService.usuario.usuario).then((data:UsuarioCentroCosto[])=>{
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
 


}
