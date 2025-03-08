import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UsuariosService } from '../services/usuarios.service';
import { AlertasService } from '../services/alertas.service';
import { ConfiguracionesServiceService } from '../services/configuraciones-service.service';
import { UsuarioCentrosCostosService } from '../services/usuario-centros-costos.service';
import { UsuarioCentroCosto } from '../models/usuarioCentroCosto';

@Injectable({
  providedIn: 'root',
})
export class SettingsGuard {
  constructor(
    public router: Router,
    public configuracionesService: ConfiguracionesServiceService,
    public usuariosService: UsuariosService,
    public alertasService: AlertasService,
    public usuariosCentroCostosService:UsuarioCentrosCostosService
  ) {}

  canLoad() {
    if (this.usuariosService.usuario) {
      this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(this.usuariosService.usuario.usuario).then((data:UsuarioCentroCosto[])=>{
        data.forEach((centro:UsuarioCentroCosto)=>{
          if(centro.principal){
            this.usuariosCentroCostosService.centroCosto = centro;
          }
        })
         
                })
      return true;
    } else {
      const navigation = this.router.getCurrentNavigation();

      let url = null;

      if (navigation) {
        url = navigation.extractedUrl.toString();
      }

      this.usuariosService.usuario = JSON.parse(
        localStorage.getItem('usuario')
      );
      if (this.usuariosService.usuario) {

        this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(this.usuariosService.usuario.usuario).then((data:UsuarioCentroCosto[])=>{
          data.forEach((centro:UsuarioCentroCosto)=>{
            console.log('centro', centro)
            if(centro.principal){
              this.usuariosCentroCostosService.centroCosto = centro;
              console.log('centro 2', this.usuariosCentroCostosService.centroCosto)
            }
          })
           
                  })
        return true;
      } else {
        this.router.navigate(['/inicio-sesion'], {
          queryParams: { returnto: url },
        });

        return false;
      }
    }
  }
}
