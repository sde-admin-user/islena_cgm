import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { TarjetaPage } from '../tarjeta/tarjeta.page';

@Component({
  selector: 'app-mis-tarjetas',
  templateUrl: './mis-tarjetas.page.html',
  styleUrls: ['./mis-tarjetas.page.scss'],
})
export class MisTarjetasPage implements OnInit {
  tarjetas: any[] = [];
  constructor(
    public tarjetasService: TarjetasService,
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.cargarTarjetas();
  }

  async cargarTarjetas() {
    this.tarjetas =
      await this.tarjetasService.syncGetTarjetasByIdUsuarioToPromise(
        this.usuariosService.usuario.id
      );
    console.log('tarjetas', this.tarjetas);
  }

  async perfilTarjeta(tarjeta) {
    const modal = await this.modalCtrl.create({
      component: TarjetaPage,
      cssClass: 'ui-modal',
      componentProps: {
        tarjeta,
      },
    });

    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
    }
  }
}
