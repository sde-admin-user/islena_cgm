import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Notificaciones } from 'src/app/models/notificaciones';
import { AlertasService } from 'src/app/services/alertas.service';
import { NotificacionesService } from 'src/app/services/notificaciones.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-detalle-notificaciones',
  templateUrl: './detalle-notificaciones.page.html',
  styleUrls: ['./detalle-notificaciones.page.scss'],
})
export class DetalleNotificacionesPage {
  @Input() notificacion: Notificaciones;
  readonly = true;
  file = null;
  constructor(
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public notificacionesService: NotificacionesService
  ) {}

  actualizarNotificacion() {
    this.notificacion.estado = 'F';
    this.alertasService.presentaLoading('Guardando cambios!..');
    this.notificacionesService
      .syncPutNotificacionToPromise(this.notificacion)
      .then(
        (resp) => {
          this.alertasService.loadingDissmiss();
          this.modalCtrl.dismiss(true);
          this.alertasService.message(
            environment.appName,
            'Notificacion recibida!..'
          );
        },
        (error) => {
          this.alertasService.loadingDissmiss();
        }
      );
  }
  regresar() {
    this.modalCtrl.dismiss();
  }
}
