import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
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
import { NgForm } from '@angular/forms';
import { CompaniasService } from 'src/app/services/companias.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';

@Component({
  selector: 'app-editar-gasto-sin-anticipo',
  templateUrl: './editar-gasto-sin-anticipo.page.html',
  styleUrls: ['./editar-gasto-sin-anticipo.page.scss'],
})
export class EditarGastoSinAnticipoPage implements OnInit {
@Input() nuevoGasto:GastoSinAnticipo
@Input() tipo:TiposGastos;
tipoMoneda = [{id:'$',valor:'Dolares'},{id:'¢',valor:'Colones'}]
formaPago = [{id:'true',valor:'Tarjeta'},{id:'false',valor:'Efectivo'}]
companias = [];
file = null;
readonly:boolean = true;
centroCostoValido = true;
  constructor(
public alertasService:AlertasService,
public gastosSinAnticiposService:GastosSinAnticipoService,
public  controlGastosService:ControlGastosService,
public gestorImagenesService:GestorImagenesService,
public changeDetector:ChangeDetectorRef,
public modalctrl:ModalController,
public popOverCtrl:PopoverController,
public tiposGastosService:TiposGastosService,
public usuariosService:UsuariosService,
public companiasService:CompaniasService,
public usuariosCentroCostosService:UsuarioCentrosCostosService
    
  ) { }

 async  ngOnInit() {
 
    this.companiasService.syncGetCompaniasToPromise().then(companias =>{

      companias.forEach( compania =>{
let data = {
  id:compania.nombre,
  valor:compania.nombre
}
this.companias.push(data)
      })
    })
    console.log(this.nuevoGasto)
    let gastos = await this.companiasService.syncGetCompaniaCuentaGastos(this.nuevoGasto.compania);
    let i = gastos.findIndex( gasto => gasto.gasto == this.nuevoGasto.iD_TIPO_GASTO);
    if(i >=0) this.tiposGastosService.tipo = gastos[i];
    this.nuevoGasto.tiempo =   this.nuevoGasto.tiempo ? this.nuevoGasto.tiempo.trim() : '';
  }
  
  async actualziarGasto() {
   
    if(Number(this.nuevoGasto.monto)  <= 0) return  this.alertasService.message('SD1 Móvil','Lo sentimos el monto debe ser mayor a 0');  
    if(!this.nuevoGasto.compania) return this.alertasService.message('SD1 Móvil','Debe seleccionar una compañia para continuar!.');
   if(this.nuevoGasto.estatus != 'I'){
    this.nuevoGasto.estatus = 'P';
   }

    this.alertasService.presentaLoading('Guardando cambios...')
    this.nuevoGasto.iD_TIPO_GASTO =  this.tiposGastosService.tipo ? this.tiposGastosService.tipo.gasto : this.nuevoGasto.iD_TIPO_GASTO;
    if(this.gestorImagenesService.images.length > 0){
      this.nuevoGasto.adjunto = this.gestorImagenesService.images[0].fileName

    }

    await this.gastosSinAnticiposService.syncPutGastoSinAnticipoToPromise(this.nuevoGasto);

    //this.controlGastosService.limpiarDatos();
    //await this.controlGastosService.syncTiposGastos();
    //this.controlGastosService.gastoSinAnticipo = true;
    //await this.controlGastosService.sincronizarGastos();

    this.regresar();
    this.alertasService.loadingDissmiss();
    this.alertasService.message('SD1 Móvil', 'Gasto Actualizado!.')
  }
  borrarImagen() {

    this.gestorImagenesService.reset()
  }

  cargarImagen() {
    this.gestorImagenesService.startUpload();
  }
  adjuntarImagen( ){
    
    this.gestorImagenesService.alertaCamara().then(resp =>{
      console.log('done')
      console.log('resp')
 
      this.changeDetector.detectChanges();
    
     })
   
  }
  regresar() {
    this.modalctrl.dismiss();
  }
  borrarAdjunto() {
    if (this.gestorImagenesService.images.length > 0) {
      this.gestorImagenesService.deleteImage(this.gestorImagenesService.images[0])
    }
  }


  async calendarioPopOver() {
    const popover = await this.popOverCtrl.create({
      component: CalendarioPopoverPage,
      cssClass: 'my-custom-class',
      translucent: true,
      componentProps: {
        fecha: this.nuevoGasto.fecha
      }
    });
    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (data != undefined) {
 
      this.nuevoGasto.fecha = data.fecha;
      this.nuevoGasto.fecha.setHours(0, 0, 0, 0);


    }
  }
  
 companiasChange($event){
   this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(this.usuariosService.usuario.usuario).then(centros =>{
    let i =  centros.filter(centro => centro.coD_COMPANIA == $event.detail.value)
    if(i.length == 0){
      this.centroCostoValido = false;
      return this.alertasService.message('SD1 Móvil','Lo sentimos no tiene centros de costos para esta compañia, por favor agregar el centro de costo!..')
    }else{
      this.centroCostoValido = true;
      this.nuevoGasto.centrO_COSTOS = i[0].centrO_COSTO;
    }
  })

 }
 // Convert money to percentage
  moneyToPercentage($event) {
    this.nuevoGasto.porcentajeiva =  ($event.detail.value * 100 ) / this.nuevoGasto.monto;
 }
 percentageToMoney($event) {
  this.nuevoGasto.montoiva =  ($event.detail.value / 100) * this.nuevoGasto.monto;
}
  async tiposGastosModal(ngForm:NgForm){
    let compania  = ngForm.value.compania;
    if(!compania) return this.alertasService.message('SD1 Móvil','Debe seleccionar una compañia para continuar!.');
  await  this.tiposGastosService.tiposGastosModal(compania)

  }
  async deleteGastoSinAnticipo(){
    await this.gastosSinAnticiposService.syncDeleteGastoSinAnticipoToPromise(this.nuevoGasto.id);
    this.controlGastosService.accionGasto  = true;
     this.controlGastosService.sincronizarGastos();
   
     this.modalctrl.dismiss(true)
     this.alertasService.loadingDissmiss();
   }

   calcularMonto(){
    let montoAlimentacion =  this.nuevoGasto.tiempo == 'D' ? 3500 : 4500;
    let montoHospedaje =  40000;
    if( this.nuevoGasto.monto >  montoAlimentacion && this.tiposGastosService.tipo && this.tiposGastosService.tipo.gasto == 'G001'){
      setTimeout( () =>{
        this.nuevoGasto.monto = 0;
        this.nuevoGasto.porcentajeiva = 0;
        this.nuevoGasto.montoiva = 0;
       }, 100)
      this.alertasService.message('SD1 Móvil!','El monto excede el límite permitido.');
      return
    }
    if( this.nuevoGasto.monto >  montoHospedaje && this.tiposGastosService.tipo && this.tiposGastosService.tipo.gasto == 'G007'){
   setTimeout( () =>{
    this.nuevoGasto.monto = 0;
    this.nuevoGasto.porcentajeiva = 0;
    this.nuevoGasto.montoiva = 0;
   }, 100)
      this.alertasService.message('SD1 Móvil!','El monto excede el límite permitido.');
      return
    }
  }
}
