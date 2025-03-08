import { Component, OnInit } from '@angular/core';
import { Solicitudes } from 'src/app/models/solicitudes';
import { SolicitudesService } from 'src/app/services/solitiudes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CrearEditarSolicitudPage } from '../crear-editar-solicitud/crear-editar-solicitud.page';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-solicitudes',
  templateUrl: './solicitudes.page.html',
  styleUrls: ['./solicitudes.page.scss'],
})
export class SolicitudesPage implements OnInit {
solicitudes:Solicitudes[]=[];
 
  constructor(
public usuariosService:UsuariosService,
public solicitudesService:SolicitudesService,
public modalCtrl:ModalController

  ) { }

async  ngOnInit() {
  
  this.cargarDatos();
 
  }

 
  async cargarDatos(){
    this.solicitudes = await this.solicitudesService.syncGetSolicitudesUsuarioToPromise(this.usuariosService.usuario.usuario);
    console.log('solicitudes', this.solicitudes)
  }
  async gestionarSolicitud(solicitud:Solicitudes) {
 
       const modal = await this.modalCtrl.create({
         component: CrearEditarSolicitudPage,
         cssClass: 'ui-modal',
         componentProps: {
           solicitud
         },
         mode: 'md',
       });
       await modal.present();
       const { data } = await modal.onDidDismiss();
       if (data !== undefined) {
        this.cargarDatos();
       }
      
     }
}
