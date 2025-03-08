import { Component, Input, OnInit } from '@angular/core';
import { CompaniasService } from 'src/app/services/companias.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { ModalController, PopoverController } from '@ionic/angular';
import { Solicitudes } from 'src/app/models/solicitudes';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { NgForm } from '@angular/forms';
import { SolicitudesService } from 'src/app/services/solitiudes.service';
import { AlertasService } from 'src/app/services/alertas.service';

@Component({
  selector: 'app-crear-editar-solicitud',
  templateUrl: './crear-editar-solicitud.page.html',
  styleUrls: ['./crear-editar-solicitud.page.scss'],
})
export class CrearEditarSolicitudPage implements OnInit {
  companias:any[] = []
  @Input() solicitud :Solicitudes
  readonly = true;
  constructor(
public companiasService:CompaniasService,
public popOverCtrl:PopoverController,
public usuariosService:UsuariosService,
public modalCtrl:ModalController,
public solicitudesService:SolicitudesService,
public alertasService:AlertasService


  ) { }
  ngOnInit() {
    if(!this.solicitud){
      this.solicitud = {
        id: null,
        asiento: '',
        coD_COMPANIA: 'ISLENA',
        moneda: '¢',
       fechA_INICIO: new Date(),
       fechA_FIN:new Date(),
       usuario: this.usuariosService.usuario.usuario,
       descripcion:'',
       estatus:'P',
       montO_SOLICITADO:0,
       montO_APROBADO:0,
       aprobador:'',
       resolucion:''
    }
    }
    console.log(this.solicitud,'solicitud')
    this.companiasService.syncGetCompaniasToPromise().then(companias =>{

      companias.forEach( compania =>{
let data = {
  id:compania.nombre,
  valor:compania.nombre
}
console.log(data)
this.companias.push(data)
      })
    })

}
regresar(){
  this.modalCtrl.dismiss()
}
Finalizar(){
  this.solicitud.estatus = 'C';
  this.solicitudesService.syncPutSolicitudToPromise(this.solicitud).then(resp =>{
    this.alertasService.message('SD1 Móvil','Solicitud Actualizada!.')
    this.modalCtrl.dismiss(true)
  })
}
actualziarGasto(){


  if(this.solicitud.id){
    this.solicitudesService.syncPutSolicitudToPromise(this.solicitud).then(resp =>{
      this.alertasService.message('SD1 Móvil','Solicitud Actualizada!.')
      this.modalCtrl.dismiss(true)
    })


  }else{
    this.solicitudesService.syncPostSolicitudToPromise(this.solicitud).then(resp =>{
      this.alertasService.message('SD1 Móvil','Solicitud Enviada!.')
      this.modalCtrl.dismiss(true)
    })
  }

}
async calendarioPopOver(index) {

  const popover = await this.popOverCtrl.create({
    component: CalendarioPopoverPage,
    cssClass: 'my-custom-class',
    translucent: true,
    componentProps: {
      fecha: index == 1 ? this.solicitud.fechA_INICIO : this.solicitud.fechA_FIN
    }
  });
  await popover.present();

  const { data } = await popover.onDidDismiss();

  if (data != undefined) {
   if(index == 1){
    let fechaInicial = new Date(new Date());
    fechaInicial.setHours(0, 0, 0, 0);
    let fechaCorte = new Date(new Date());
    fechaCorte.setHours(0, 0, 0, 0);
    let nuevaFecha = new Date(data.fecha);
    nuevaFecha.setHours(0, 0, 0, 0);
    this.solicitud.fechA_INICIO = nuevaFecha;
   }else {
    let fechaInicial = new Date(this.solicitud.fechA_INICIO);
    fechaInicial.setHours(0, 0, 0, 0);
    let fechaCorte = new Date(new Date());
    fechaCorte.setHours(0, 0, 0, 0);
    let nuevaFecha = new Date(data.fecha);
    nuevaFecha.setHours(0, 0, 0, 0);
    this.solicitud.fechA_FIN = nuevaFecha;
   }


  }
}


}
