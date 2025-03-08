import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { UsuarioCentroCosto } from 'src/app/models/usuarioCentroCosto';
import { AlertasService } from 'src/app/services/alertas.service';
import { UsuarioCentrosCostosService } from 'src/app/services/usuario-centros-costos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-agregar-centro-costo',
  templateUrl: './agregar-centro-costo.page.html',
  styleUrls: ['./agregar-centro-costo.page.scss'],
})
export class AgregarCentroCostoPage implements OnInit {
  companias = [{ id: 'ISLENA', valor: 'ISLENA' }];
  centro: UsuarioCentroCosto = {
    id: null,
    usuario: this.usuariosService.usuario.usuario,
    coD_COMPANIA: 'ISLENA',
    centrO_COSTO: null,
    principal: false,
  };
  constructor(
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController,
    public usuariosCentroCostosService: UsuarioCentrosCostosService,
    public alertasService: AlertasService
  ) {}

  ngOnInit() {}
  compania(fRegistroGasto: NgForm) {}

  crear() {
    this.usuariosCentroCostosService
      .syncPostUsuarioCentroCostoToPromise(this.centro)
      .then(
        (data: any) => {
          this.modalCtrl.dismiss(true);
          this.alertasService.message(
            'SD1 Móvil',
            'Se agrego el centro de costo'
          );
        },
        (error) => {
          this.alertasService.message(
            'SD1 Móvil',
            'Lo sentimos algo salio mal!..'
          );
        }
      );
  }
  regresar() {
    this.modalCtrl.dismiss();
  }
}
