import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { ValidacionFormularioPipe } from 'src/app/pipes/validacion-formulario.pipe';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';
//import * as bcrypt from 'bcryptjs';  // npm install bcryptjs --save  &&  npm install @types/bcrypt --save-dev
@Component({
  selector: 'app-cambiar-contrasena',
  templateUrl: './cambiar-contrasena.page.html',
  styleUrls: ['./cambiar-contrasena.page.scss'],
})
export class CambiarContrasenaPage {
  Contrasena = '';
  ConfirmarContrasena = '';
  constructor(
    public alertasService: AlertasService,
    public usuariosService: UsuariosService,
    public router: Router
  ) {}

  ionViewWillEnter() {
    this.limpiarDatos();
  }
  limpiarDatos() {
    this.Contrasena = '';
    this.ConfirmarContrasena = '';
  }
  async cambiarContrasena(fCambiarContrasena: NgForm) {
    const continuar = await ValidacionFormularioPipe.prototype.transform(
      fCambiarContrasena
    );
    if (!continuar) {
      return this.alertasService.message(
        environment.appName,
        'Todos los campos son obligatorios!'
      );
    }

    this.Contrasena = fCambiarContrasena.form.value.Contrasena;
    this.ConfirmarContrasena =
      fCambiarContrasena.form.value.ConfirmarContrasena;
    this.alertasService.presentaLoading('Efectuado cambios!..');

    if (this.Contrasena !== this.ConfirmarContrasena) {
      this.alertasService.loadingDissmiss();
      this.alertasService.message(
        environment.appName,
        'Las contraseñas deben de coincidir'
      );
    } else {
      this.usuariosService
        .getUsuarioToPromise(this.usuariosService.CorreoVerificacion)
        .then((resp: any) => {
          if (resp.length === 0) {
            this.alertasService.loadingDissmiss();
            this.alertasService.message(
              environment.appName,
              'Lo sentimos algo salio mal'
            );
            return;
          }
          const usuario = resp[0];
          usuario.clave = this.Contrasena; //bcrypt.hashSync(this.Contrasena, 10);
          this.usuariosService
            .syncPutUsuarioToPromise(usuario)
            .then(async (put: any) => {
              localStorage.removeItem('usuario');
              localStorage.setItem('usuario', JSON.stringify(usuario));
              this.usuariosService.usuario = usuario;

              this.alertasService.loadingDissmiss();
              this.router.navigateByUrl('/inicio/mis-gastos', {
                replaceUrl: true,
              });
            });
        });
    }
  }
}
