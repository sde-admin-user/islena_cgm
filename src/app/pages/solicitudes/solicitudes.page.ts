import { Component, OnInit } from '@angular/core';
import { Solicitudes } from 'src/app/models/solicitudes';
import { SolicitudesService } from 'src/app/services/solitiudes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { CrearEditarSolicitudPage } from '../crear-editar-solicitud/crear-editar-solicitud.page';
import { AlertController, ModalController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { environment } from 'src/environments/environment';
import { PlantillasService } from 'src/app/services/plantillas.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { EmailService } from 'src/app/services/email.service';
import { FlujoAnticiposService } from 'src/app/services/flujo-anticipos.service';

@Component({
  selector: 'app-solicitudes',
  templateUrl: './solicitudes.page.html',
  styleUrls: ['./solicitudes.page.scss'],
})
export class SolicitudesPage implements OnInit {
  solicitudes: Solicitudes[] = [];

  constructor(
    public usuariosService: UsuariosService,
    public solicitudesService: SolicitudesService,
    public modalCtrl: ModalController,
    public alertasService: AlertasService,
    public alertController: AlertController,
    public plantillasService: PlantillasService,
    public aprobadoresService: AprobadoresService,
    public emailService: EmailService,
    public fjujoAprobacionesService: FlujoAnticiposService
  ) {}

  ngOnInit() {
    this.cargarDatos();
  }

  async cargarDatos() {

    this.solicitudes =
      await this.solicitudesService.syncGetSolicitudesUsuarioToPromise(
        this.usuariosService.usuario.id
      );
  }
  async gestionarSolicitud(solicitud: Solicitudes) {
    const modal = await this.modalCtrl.create({
      component: CrearEditarSolicitudPage,
      cssClass: 'ui-modal',
      componentProps: {
        solicitud,
      },
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      this.cargarDatos();
    }
  }

      async presentDeleteAlert(solicitud) {
             this.fjujoAprobacionesService.cargarFlujos(
      solicitud.iD_SUCURSAL,
        'AS'
      );
      const alert = await this.alertController.create({
        header: '¿Cancelar solicitud?',
        message: '¿Estás seguro de que deseas cancelar esta solicitud?',
        buttons: [
          {
            text: 'No cancelar',
            role: 'cancel',
            handler: () => {},
          },
          {
            text: 'Cancelar solicitud',
            role: 'destructive',
            handler: () => {
              this.finalizar(solicitud);
            },
          },
        ],
      });

      await alert.present();
    }

    async finalizar(solicitud) {
      this.solicitudes = [];
       solicitud.estado = 'C';
      await this.alertasService.presentaLoading('Cancelando solicitud...');
      this.solicitudesService.syncPutSolicitudToPromise(solicitud).then(
        async (resp) => {
         this.enviarCorreos(solicitud);
          await this.alertasService.loadingDissmiss();
          this.cargarDatos();
          await this.alertasService.message(
            environment.appName,
            'Solicitud cancelada!.'
          );
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            environment.appName,
            'Lo sentimos, algo salio mal!.'
          );
        }
      );
    }

      async enviarCorreos(solicitud) {
    for (let a = 0; a < this.aprobadoresService.aprobadores.length; a++) {
       let email = null;
   if(solicitud.estado === 'C'){
      email = this.plantillasService.eliminarSolicitud(
        this.aprobadoresService.aprobadores[a].correo,
        `${this.usuariosService.usuario.correo}`,
        solicitud.tipO_SOLICITUD,
        solicitud
      );
   }else {
        email = this.plantillasService.aprobarSolicitud(
        this.aprobadoresService.aprobadores[a].correo,
        `${this.usuariosService.usuario.correo}`,
        solicitud.tipO_SOLICITUD,
        solicitud
      );
   }
      await this.emailService.syncPostEmailToPromise(email);
    }

  }


}
