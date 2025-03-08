import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { AlertController, ModalController, PopoverController } from '@ionic/angular';
import { anticiposLineasView } from 'src/app/models/anticiposLineasView';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import { TiposGastos } from 'src/app/models/tiposGastos';
import { GastoConAnticipo } from 'src/app/models/gastoConAnticipo';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { NuevoGastoSinAnticipoPage } from '../nuevo-gasto-sin-anticipo/nuevo-gasto-sin-anticipo.page';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
@Component({
  selector: 'app-nuevo-gasto-anticipo',
  templateUrl: './nuevo-gasto-anticipo.page.html',
  styleUrls: ['./nuevo-gasto-anticipo.page.scss'],
})
export class NuevoGastoAnticipoPage implements OnInit {
  @Input() tipoGasto: TiposGastos
  @Input() anticipo: anticiposLineasView
  tipo: TiposGastos;
  file = null;
  items: number[] = new Array(1)
  focused:boolean = false;
  nuevoGasto: GastoConAnticipo = {
      id: null,
     iD_LINEA_ANTICIPO: this.anticiposService.vistaAnticipo.iD_LINEA,
      iD_TIPO_GASTO: null,
      fecha: new Date(),
     tarjeta: false,
     excedente: false,
       usuario: this.usuariosService.usuario.usuario,
      referencia: null,
     centrO_COSTOS: this.usuariosCentroCostosService.centroCosto.centrO_COSTO,
      cuentaA_CONTABLE: null,
      proveedor: null,
      justificacion: null,
      descripcion: null,
      adjunto: null,
     monto: 0,
     porcentajeiva: 0,
      montoiva: 0,
     estatus: 'I',
     observaciones: null,
     tiempo:''
    

  }
  readonly: boolean = true;
tipoMoneda = [{id:'$',valor:'Dolares'},{id:'₡',valor:'Colones'}]
tiposGastos:any[] = [];
  constructor(
    private usuariosService: UsuariosService,
    private modalCtrl: ModalController,
    public popOverCtrl: PopoverController,
    public anticiposService: AnticiposService,
    public gestorImagenesService: GestorImagenesService,
    public changeDetector: ChangeDetectorRef,
    public gastosConAnticipoService: GastosConAnticipoService,
    public alertasService: AlertasService,
    public controlGastosService: ControlGastosService,
    public alertCtrl: AlertController,
    public tiposGastosService: TiposGastosService,
    public usuariosCentroCostosService:UsuarioCentrosCostosService

  ) { }

  ngOnInit() {
    this.tiposGastosService.syncGetTiposGastosToPtomise().then( resp =>{
      this.tiposGastos = resp;
      console.log(this.tiposGastos,'tipos')
    })
    this.nuevoGasto.fecha.setHours(0, 0, 0, 0);
    this.borrarAdjunto();
  }
  onBlur(event: any) {
    const value = event.target.value;

    if (!value) {
      this.focused = false;
    }
  }
   // Convert percentage to money
   moneyToPercentage($event) {
    this.nuevoGasto.porcentajeiva =  ($event.detail.value * 100 ) / this.nuevoGasto.monto;
 }
 percentageToMoney($event) {
  this.nuevoGasto.montoiva =  ($event.detail.value / 100) * this.nuevoGasto.monto;
}
  async registrarExcedente() {
    const alert = await this.alertCtrl.create({
      header: 'SD1 Móvil',
      subHeader: 'El monto supera el disponible del anticipo!. ¿Desea crear un gasto con excedente?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            
          },
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: async  () => {
            this.alertasService.presentaLoading('Guardando cambios...')
            // Actualizar Excedente Anticipo, Incrementar Lineas Excedentes
            let montoExcedente = this.nuevoGasto.monto - this.anticiposService.vistaAnticipo.restante;
            let monto =  this.nuevoGasto.monto - montoExcedente;
  
            let anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.id);
            let anticipo = anticipos[0];
               // anticipo.restante -= monto;
             //   anticipo.utilizado = anticipo.monto - anticipo.restante;
                anticipo.excedente =    anticipo.excedente  + montoExcedente;
                anticipo.lineaS_EXCEDENTE += 1;
            let lineaAnticipos = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.iD_LINEA);
            let lineaAnticipo = lineaAnticipos[0];
              //  lineaAnticipo.restante -= monto;
              lineaAnticipo.restante = 0;
                lineaAnticipo.utilizado =  lineaAnticipo.monto;
                lineaAnticipo.excedente = lineaAnticipo.excedente + montoExcedente;
               // Actualizar Excedente linea Anticipo 
            this.nuevoGasto.excedente = true;
            this.nuevoGasto.iD_TIPO_GASTO = this.tiposGastosService.tipo.gasto
            this.anticiposService.vistaAnticipo.restante = 0;
            this.anticiposService.vistaAnticipo.utilizado = this.anticiposService.vistaAnticipo.monto - this.anticiposService.vistaAnticipo.restante;
            this.anticiposService.vistaAnticipo.excedente += montoExcedente;

            this.gastosConAnticipoService.syncPostGastoConAnticipoToPromise([this.nuevoGasto]).then(
              async (resp) => {
                await this.anticiposService.syncPutAnticipoToPromise(anticipo);
                await this.anticiposService.syncPutLineaAnticipoToPromise(lineaAnticipo)
                if (this.gestorImagenesService.images.length > 0) {
                  await this.gestorImagenesService.startUpload();
                }
                this.usuariosService.loadingDissmiss();
                this.modalCtrl.dismiss(true);
                this.usuariosService.presentAlert('SD1 Móvil', 'Gasto Registrado');
               
              }, error => {
                this.usuariosService.loadingDissmiss();
                this.usuariosService.presentAlert('SD1 Móvil', 'ERROR sincronizando con la BD...!!!');
              })
                      
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
     
  }
 // Convert money to percentage
 

  async registrarGasto() {
   // let gasto = fRegistroGasto.value;
    // this.nuevoGasto.proveedor =  gasto.proveedor
    // this.nuevoGasto.referencia =  gasto.referencia
    // //this.nuevoGasto.moneda =  gasto.moneda
    // this.nuevoGasto.monto =  gasto.monto
    // this.nuevoGasto.descripcion =  gasto.descripcion
    // this.nuevoGasto.porcentajeiva = gasto.porcentajeIVA;
    // this.nuevoGasto.montoiva = gasto.montoIVA;
    if (!this.nuevoGasto.referencia || !this.nuevoGasto.monto || !this.nuevoGasto.proveedor) {
      return  this.usuariosService.presentAlert('SD1 Móvil', 'Todos los campos son requeridos!..');
      
    }
    if(Number(this.nuevoGasto.monto)  <= 0) return  this.alertasService.message('SD1 Móvil','Lo sentimos el monto debe ser mayor a 0');  
    // if (this.anticiposService.vistaAnticipo.restante == 0) {
    //   return this.usuariosService.presentAlert('SD1 Móvil', 'Lo sentimos no se pueden registrar gastos, por favor liquidar el anticipo!..');
    // }
    if (this.nuevoGasto.monto > this.anticiposService.vistaAnticipo.restante) {

      return   this.registrarExcedente();
       
     // return this.Alerta();
      
    }
    this.alertasService.presentaLoading('Guardando cambios...')
    this.nuevoGasto.iD_TIPO_GASTO = this.tiposGastosService.tipo.gasto
    let anticipos = await this.anticiposService.syncGetUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.id);
    let anticipo = anticipos[0];
    let lineaAnticipos = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(this.anticiposService.vistaAnticipo.iD_LINEA);

    let lineaAnticipo = lineaAnticipos[0];

    // anticipo
    anticipo.restante -= this.nuevoGasto.monto;
    anticipo.utilizado = anticipo.monto - anticipo.restante;

   // linea

    lineaAnticipo.restante -= this.nuevoGasto.monto;
    lineaAnticipo.utilizado =  lineaAnticipo.monto - lineaAnticipo.restante;

// anticipo vista

this.anticiposService.vistaAnticipo.restante -= this.nuevoGasto.monto;
this.anticiposService.vistaAnticipo.utilizado = this.anticiposService.vistaAnticipo.monto - this.anticiposService.vistaAnticipo.restante;

    if (this.gestorImagenesService.images.length > 0) {
      this.nuevoGasto.adjunto = this.gestorImagenesService.images[0].fileName

    }
    this.gastosConAnticipoService.syncPostGastoConAnticipoToPromise([this.nuevoGasto]).then(
      async (resp) => {
        await this.anticiposService.syncPutAnticipoToPromise(anticipo);
        await this.anticiposService.syncPutLineaAnticipoToPromise(lineaAnticipo)
        if (this.gestorImagenesService.images.length > 0) {
          await this.gestorImagenesService.startUpload();
        }
        this.usuariosService.loadingDissmiss();
        this.usuariosService.presentAlert('SD1 Móvil', 'Gasto Registrado');
        this.modalCtrl.dismiss({ 'check': true, });
      }, error => {
        this.usuariosService.loadingDissmiss();
        this.usuariosService.presentAlert('SD1 Móvil', 'ERROR sincronizando con la BD...!!!');
      }
    )


  }

  async Alerta() {
    let data1 = 0;
    const alert = await this.alertCtrl.create({
      header: 'SD1 Móvil',
      subHeader: 'El monto supera el disponible del anticipo!.',
      message: '¿Desea crear un gasto sin anticipo?',
      mode: 'ios',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {

          },
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: () => {
            this.nuevoGasto.adjunto = this.file;
            this.gastoSinAnticipo()
          },
        },
      ],
    });

    alert.present();
  }
  async gastoSinAnticipo() {
    this.modalCtrl.dismiss(true);
    const modal = await this.modalCtrl.create({
      component: NuevoGastoSinAnticipoPage,
      mode: 'ios',
      componentProps: {
        gastoConAnticipo: this.nuevoGasto,
        tipoGasto: this.tipoGasto
      }
    });
    await modal.present();

    const { data } = await modal.onDidDismiss();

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
        return   this.usuariosService.presentAlert('SD1 Móvil!', 'La fecha no pude ser mayor que la fecha de corte.');
        
      }
      if (nuevaFecha.getTime() < fechaInicial.getTime()) {
        return   this.usuariosService.presentAlert('SD1 Móvil!', 'La fecha no pude ser menor que la fecha de inicial.');
        
      }

      this.nuevoGasto.fecha = nuevaFecha;
      this.nuevoGasto.fecha.setHours(0, 0, 0, 0);

    }
  }

  regresar() {
    this.modalCtrl.dismiss();
  }

  borrarImagen() {
    this.gestorImagenesService.reset()
  }

  cargarImagen() {
    this.gestorImagenesService.startUpload();
  }
  adjuntarImagen( ){
    if(this.gestorImagenesService.images.length > 0) return this.gestorImagenesService.gestorAdjuntos();
    this.gestorImagenesService.alertaCamara().then(resp =>{
      console.log('done')
      console.log('resp')
 
      this.changeDetector.detectChanges();
     })
  }
  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  borrarAdjunto() {
    if (this.gestorImagenesService.images.length > 0) {
      this.gestorImagenesService.deleteImage(this.gestorImagenesService.images[0])
    }
  }
  async tiposGastosModal(){
    let compania = this.usuariosCentroCostosService.centroCosto.coD_COMPANIA;
  
  await  this.tiposGastosService.tiposGastosModal(compania)

  }
  calcularMonto(){
    if(!this.tiposGastosService.tipo) return
    this.nuevoGasto.porcentajeiva = 0;
    this.nuevoGasto.montoiva = 0;
    let indexTipoGasto =  this.tiposGastos.findIndex( tipo => tipo.tipo ==  this.tiposGastosService.tipo.gasto);
    console.log(this.tipo, this.nuevoGasto)
   
    let montoAlimentacion =  this.nuevoGasto.tiempo == 'D' ? this.tiposGastos[indexTipoGasto].limitE_GASTO_PRIMARIO : this.nuevoGasto.tiempo == 'A' ? 
    this.tiposGastos[indexTipoGasto].limitE_GASTO_SECUNDARIO :  this.tiposGastos[indexTipoGasto].limitE_GASTO_TERCIARIO;
    let montoHospedaje =  this.tiposGastos[indexTipoGasto].limitE_GASTO_PRIMARIO;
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
