import { Component, OnInit } from '@angular/core';
import { Devoluciones } from 'src/app/models/devoluciones';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Excedentes } from '../../models/excedentes';
import { ExcedentesService } from 'src/app/services/excedentes.service';

@Component({
  selector: 'app-devoluciones',
  templateUrl: './devoluciones.page.html',
  styleUrls: ['./devoluciones.page.scss'],
})
export class DevolucionesPage implements OnInit {
  excedentes:Excedentes[]=[]
  constructor(
  public alertasService:AlertasService,
  public excedentesService:ExcedentesService,
  public usuariosService:UsuariosService  
  ) { }

  ngOnInit() {
    this.alertasService.presentaLoading('Cargando datos...');
    this.excedentesService.syncGetExcedentesUsuarioToPromise(this.usuariosService.usuario.usuario).then(excedentes =>{
      this.excedentes = excedentes;
      this.alertasService.loadingDissmiss();
    }, error =>{
      this.alertasService.loadingDissmiss();
      this.alertasService.message('SD1 Móvil', 'Lo sentimos algo salio mal!..')
    })
  }

}
