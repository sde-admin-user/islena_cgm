import { Component, OnInit } from '@angular/core';
import { Excedentes } from 'src/app/models/excedentes';
import { AlertasService } from 'src/app/services/alertas.service';
import { ExcedentesService } from 'src/app/services/excedentes.service';
import { SobrantesService } from 'src/app/services/sobrantes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-excedentes',
  templateUrl: './excedentes.page.html',
  styleUrls: ['./excedentes.page.scss'],
})
export class ExcedentesPage  {

  excedentes:Excedentes[]=[]
  constructor(
  public alertasService:AlertasService,
  public excedentesService:ExcedentesService,
  public usuariosService:UsuariosService  
  ) { }

  ionViewWillEnter() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.excedentesService.syncGetUsuarioExcedentesToPromise(this.usuariosService.usuario.usuario).then(excedentes =>{
      this.excedentes = excedentes;
      console.log(this.excedentes)
      this.alertasService.loadingDissmiss();
    }, error =>{
      this.alertasService.loadingDissmiss();
      this.alertasService.message('SD1 Móvil','Lo sentimos algo salio mal!..')
    })
  }

}
