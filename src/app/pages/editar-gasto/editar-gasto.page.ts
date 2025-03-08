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
import { NgForm } from '@angular/forms';
import { CompaniasService } from 'src/app/services/companias.service';

@Component({
  selector: 'app-editar-gasto',
  templateUrl: './editar-gasto.page.html',
  styleUrls: ['./editar-gasto.page.scss'],
})
export class EditarGastoPage implements OnInit {
  @Input() nuevoGasto: GastoConAnticipo
  montoAnterior = 0;
  restanteAnterior = 0;
  @Input() tipo:TiposGastos;
  file = null;
  readonly: boolean = true;
  tipoGasto:any
  constructor(
    public modalctrl: ModalController,
    public gastosConAnticipoService: GastosConAnticipoService,
    public gestorImagenesService: GestorImagenesService,
    public changeDetector: ChangeDetectorRef,
    public alertasService: AlertasService,
    public anticiposService: AnticiposService,
    public usuariosService: UsuariosService,
    public popOverCtrl:PopoverController,
    public tiposGastosService:TiposGastosService,
    public  controlGastosService:ControlGastosService,
    public companiasService:CompaniasService
  ) { }

  async ngOnInit() {
    this.montoAnterior = this.nuevoGasto.monto;
    this.nuevoGasto.tiempo =   this.nuevoGasto.tiempo ? this.nuevoGasto.tiempo.trim() : '';
    // let i = this.tiposGastosService.tiposGastos.findIndex(e => e.tipo == this.nuevoGasto.iD_TIPO_GASTO);
    //  if(i >=0)  {
    //   this.tipoGasto = this.tiposGastosService.tiposGastos[i];
    //  }
    let gastos = await this.companiasService.syncGetCompaniaCuentaGastos(this.anticiposService.anticipo.coD_COMPANIA);
    let i = gastos.findIndex( gasto => gasto.gasto == this.nuevoGasto.iD_TIPO_GASTO);
    if(i >=0) this.tiposGastosService.tipo = gastos[i];
  
    console.log(this.nuevoGasto,'agasto')

    if(this.nuevoGasto.estatus == 'R'){
     // this.alertasService.message('SD1 Móvil', this.nuevoGasto.observaciones)
    }
  }

  async actualziarGasto() {
   // let gasto = fRegistroGasto.value;
    if(Number(this.nuevoGasto.monto)  <= 0) return  this.alertasService.message('SD1 Móvil','Lo sentimos el monto debe ser mayor a 0');  
    // this.nuevoGasto.proveedor =  gasto.proveedor
    // this.nuevoGasto.referencia =  gasto.referencia
    // this.nuevoGasto.monto =  Number(gasto.monto)
    // this.nuevoGasto.descripcion =  gasto.descripcion
    // this.nuevoGasto.porcentajeiva = gasto.porcentajeIVA;
    // this.nuevoGasto.montoiva = gasto.montoIVA;
    if(this.nuevoGasto.monto < 0  && this.montoAnterior != this.nuevoGasto.monto || this.nuevoGasto.monto > this.anticiposService.vistaAnticipo.restante  && this.montoAnterior != this.nuevoGasto.monto){

      return this.alertasService.message('SD1 Móvil','Lo sentimos el monto excede el limite de disponible')
    }
    this.alertasService.presentaLoading('Guardando cambios...')
    this.nuevoGasto.iD_TIPO_GASTO =  this.tiposGastosService.tipo ? this.tiposGastosService.tipo.gasto : this.nuevoGasto.iD_TIPO_GASTO;

    this.controlGastosService.accionGasto = true;
    if(this.gestorImagenesService.images.length > 0){
      this.nuevoGasto.adjunto = this.gestorImagenesService.images[0].fileName

    }
    await this.gastosConAnticipoService.syncPutGastoConAnticipoToPromise(this.nuevoGasto);

    let anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.id);
    let anticipo = anticipos[0];
    anticipo.utilizado -= this.montoAnterior;
    anticipo.utilizado += this.nuevoGasto.monto;
    
    anticipo.restante = anticipo.monto - anticipo.utilizado;



  

    let lineas = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.iD_LINEA);
    await this.anticiposService.syncPutAnticipoToPromise(anticipo);
    let linea = lineas[0];
    linea.utilizado -= this.montoAnterior;
    linea.utilizado += this.nuevoGasto.monto;
    linea.restante = linea.monto - linea.utilizado;

    this.anticiposService.vistaAnticipo.utilizado  -= this.montoAnterior;
    this.anticiposService.vistaAnticipo.utilizado  += this.nuevoGasto.monto;

    this.anticiposService.vistaAnticipo.restante =  linea.monto - linea.utilizado;  
 

    await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
   //this.controlGastosService.sincronizarGastos();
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
      let fechaInicial = new Date(this.anticiposService.vistaAnticipo.fechA_INICIAL);
      fechaInicial.setHours(0, 0, 0, 0);
      let fechaCorte = new Date(this.anticiposService.vistaAnticipo.fechA_FINAL);
      fechaCorte.setHours(0, 0, 0, 0);
      let nuevaFecha = new Date(data.fecha);
      nuevaFecha.setHours(0, 0, 0, 0);
      if (nuevaFecha.getTime() > fechaCorte.getTime()) {
        this.usuariosService.presentAlert('SD1 Móvil', 'La fecha no pude ser mayor que la fecha de corte.');
        return
      }
      if (nuevaFecha.getTime() < fechaInicial.getTime()) {
        this.usuariosService.presentAlert('SD1 Móvil', 'La fecha no pude ser menor que la fecha de inicial.');
        return
      }
      this.nuevoGasto.fecha = data.fecha;
      this.nuevoGasto.fecha.setHours(0, 0, 0, 0);


    }
  }

  // Convert percentage to money
  moneyToPercentage($event) {
    this.nuevoGasto.porcentajeiva =  ($event.detail.value * 100 ) / this.nuevoGasto.monto;
 }
 percentageToMoney($event) {
  this.nuevoGasto.montoiva =  ($event.detail.value / 100) * this.nuevoGasto.monto;
}
  async tiposGastosModal(){
    let compania = this.anticiposService.vistaAnticipo.coD_COMPANIA;
  await  this.tiposGastosService.tiposGastosModal(compania)
  let i = this.tiposGastosService.tiposGastos.findIndex(e => e.tipo == this.tiposGastosService.tipo.gasto);
  if(i >=0) this.tipoGasto = this.tiposGastosService.tiposGastos[i];

  }

  actualizarTiposGastos(ngForm:NgForm){
    let data = ngForm.value;
    console.log(data,'data')
    let i = this.tiposGastosService.tiposGastos.findIndex(e => e.tipo == data.tipoGasto);
    if(i >=0) this.tipoGasto = this.tiposGastosService.tiposGastos[i];
  }
  async deleteGastoConAnticipo(){
    this.alertasService.presentaLoading('Eliminando Gasto!')
    let anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.id);
 
      let anticipo = anticipos[0];
  
      anticipo.utilizado -= this.nuevoGasto.monto;
      anticipo.restante = anticipo.monto - anticipo.utilizado;
 
    
      
      let lineas = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.iD_LINEA);
      await this.anticiposService.syncPutAnticipoToPromise(anticipo);
      let linea = lineas[0];
      linea.utilizado -=  this.nuevoGasto.monto;
      linea.restante = linea.monto - linea.utilizado;
      this.anticiposService.vistaAnticipo.utilizado -=  this.nuevoGasto.monto;
 
      this.anticiposService.vistaAnticipo.restante =   linea.monto   - linea.utilizado;  
      
      await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
    this.gastosConAnticipoService.syncDeleteGastoConAnticipoToPromise( this.nuevoGasto.id);
    this.controlGastosService.accionGasto = true;
    this.alertasService.loadingDissmiss();
    this.modalctrl.dismiss(true);
     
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
