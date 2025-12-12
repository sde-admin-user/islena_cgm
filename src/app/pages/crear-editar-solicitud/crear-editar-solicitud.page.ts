import { Component, Input, OnInit } from '@angular/core';
import { CalendarioPopoverPage } from '../calendario-popover/calendario-popover.page';
import {
  AlertController,
  ModalController,
  PopoverController,
} from '@ionic/angular';
import { Solicitudes } from 'src/app/models/solicitudes';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { SolicitudesService } from 'src/app/services/solitiudes.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { SucursalesService } from 'src/app/services/sucursales.service';
import { ComentariosPage } from '../comentarios/comentarios.page';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { environment } from 'src/environments/environment';
import { PlantillasService } from 'src/app/services/plantillas.service';
import { EmailService } from 'src/app/services/email.service';
import { FlujoAnticiposService } from 'src/app/services/flujo-anticipos.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';

@Component({
  selector: 'app-crear-editar-solicitud',
  templateUrl: './crear-editar-solicitud.page.html',
  styleUrls: ['./crear-editar-solicitud.page.scss'],
})
export class CrearEditarSolicitudPage implements OnInit {
  companias: any[] = [];
  @Input() solicitud: Solicitudes;
  readonly = true;
  comentarios: any[] = [];
  flujos: any = [];
  constructor(
    public popOverCtrl: PopoverController,
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController,
    public solicitudesService: SolicitudesService,
    public alertasService: AlertasService,
    public sucursalesService: SucursalesService,
    public comentariosProcesosService: ComentariosProcesosService,
    public alertController: AlertController,
    public plantillasService: PlantillasService,
    public emailService: EmailService,
    public aprobadoresService: AprobadoresService,
    public fjujoAprobacionesService: FlujoAnticiposService
  ) {}
  ngOnInit() {
    this.cargarDatos();
  }
  async cargarDatos() {
    if (!this.solicitud) {
      this.solicitud = {
        id: null,
        tipO_SOLICITUD: 'A',
        referencia: '',
        iD_SUCURSAL: null,
        iD_USUARIO: this.usuariosService.usuario.id,
        moneda: 'C',
        fechA_INICIO: new Date(),
        fechA_FIN: new Date(),
          titulo: '',
        descripcion: '',
        estado: 'P',
        montO_SOLICITADO: null,
        montO_APROBADO: 0,
        aprobador: '',
        resolucion: '',
      };
    } else {
      this.fjujoAprobacionesService.cargarFlujos(
        this.solicitud.iD_SUCURSAL,
        'AS'
      );
      this.cargarComentarios();
    }
    if (this.solicitud.estado === 'R') {
      await this.alertasService.message(
        environment.appName,
        `La solicitud ha sido rechazada. Revisa los comentarios, realiza las acciones pendientes y vuelve a enviarlo.`
      );
    }
    if (this.solicitud.estado === 'A') {
      await this.alertasService.message(
        environment.appName,
        `La solicitud ya ha sido aprobada. Se te notificará tan pronto se procese la solicitud.`
      );
    }
  }
  regresar() {
    this.modalCtrl.dismiss();
  }

  async enviarCorreos() {
    for (let a = 0; a < this.aprobadoresService.aprobadores.length; a++) {
       let email = null;
   if(this.solicitud.estado === 'C'){
      email = this.plantillasService.eliminarSolicitud(
        this.aprobadoresService.aprobadores[a].correo,
        `${this.usuariosService.usuario.correo}`,
        this.solicitud.tipO_SOLICITUD,
        this.solicitud
      );
   }else {
        email = this.plantillasService.aprobarSolicitud(
        this.aprobadoresService.aprobadores[a].correo,
        `${this.usuariosService.usuario.correo}`,
        this.solicitud.tipO_SOLICITUD,
        this.solicitud
      );
   }
      await this.emailService.syncPostEmailToPromise(email);
    }
  }
  async finalizar() {
    this.solicitud.estado = 'C';
    await this.alertasService.presentaLoading('Cancelando solicitud...');
    this.solicitudesService.syncPutSolicitudToPromise(this.solicitud).then(
      async (resp) => {
        this.enviarCorreos();
        await this.alertasService.loadingDissmiss();
        this.modalCtrl.dismiss(true);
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

  async presentDeleteAlert() {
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
            this.finalizar();
          },
        },
      ],
    });

    await alert.present();
  }

  async actualizarSolicitud() {
    if (!this.solicitud.iD_SUCURSAL) {
      await this.alertasService.message(
        environment.appName,
        'La sucursal es obligatoria.'
      );
      return;
    }

    if (!this.solicitud.tipO_SOLICITUD) {
      await this.alertasService.message(
        environment.appName,
        'El tipo de solicitud es obligatorio.'
      );
      return;
    }

    if (!this.solicitud.fechA_INICIO && this.solicitud.tipO_SOLICITUD === 'A') {
      await this.alertasService.message(
        environment.appName,
        'La fecha de inicio es obligatoria.'
      );
      return;
    }

    if (!this.solicitud.fechA_FIN && this.solicitud.tipO_SOLICITUD === 'A') {
      await this.alertasService.message(
        environment.appName,
        'La fecha de fin es obligatoria.'
      );
      return;
    }

    if (!this.solicitud.moneda) {
      await this.alertasService.message(
        environment.appName,
        'La moneda es obligatoria.'
      );
      return;
    }

    if (!this.solicitud.descripcion) {
      await this.alertasService.message(
        environment.appName,
        'La descripción es obligatoria.'
      );
      return;
    }
    if (this.solicitud.montO_SOLICITADO <= 0) {
      await this.alertasService.message(
        environment.appName,
        'La monto es obligatorio.'
      );
      return;
    }
    if (this.solicitud.id) {
      await this.alertasService.presentaLoading('Actualizando solicitud...');
      this.solicitud.estado = 'P';
      this.solicitudesService.syncPutSolicitudToPromise(this.solicitud).then(
        async (resp) => {
          await this.alertasService.loadingDissmiss();
          this.modalCtrl.dismiss(true);
          await this.alertasService.message(
            environment.appName,
            'Solicitud actualizada!.'
          );
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          await this.alertasService.message(
            environment.appName,
            'Lo sentimos, algo salio mal!.'
          );
        }
      );
    } else {
      await this.alertasService.presentaLoading('Guardando solicitud...');
      this.solicitudesService.syncPostSolicitudToPromise(this.solicitud).then(
        async (resp) => {
          this.enviarCorreos();
          this.modalCtrl.dismiss(true);
          await this.alertasService.loadingDissmiss();
          await this.alertasService.message(
            environment.appName,
            'Solicitud guardada!.'
          );
        },
        async (error) => {
          await this.alertasService.loadingDissmiss();
          await this.alertasService.message(
            environment.appName,
            'Lo sentimos, algo salio mal!.'
          );
        }
      );
    }
  }
  async calendarioPopOver(index) {

    if (this.solicitud.estado === 'A') {
      return;
    }
    const popover = await this.popOverCtrl.create({
      component: CalendarioPopoverPage,
      cssClass: 'my-custom-class',
      translucent: true,
      componentProps: {
        fecha:
          index === 1 ? this.solicitud.fechA_INICIO : this.solicitud.fechA_FIN,
      },
    });
    await popover.present();

    const { data } = await popover.onDidDismiss();

    if (data !== undefined) {
      if (index === 1) {
        const fechaInicial = new Date(new Date());
        fechaInicial.setHours(0, 0, 0, 0);
        const fechaCorte = new Date(new Date());
        fechaCorte.setHours(0, 0, 0, 0);
        const nuevaFecha = new Date(data.fecha);
        nuevaFecha.setHours(0, 0, 0, 0);
        this.solicitud.fechA_INICIO = nuevaFecha;
      } else {
        const fechaInicial = new Date(this.solicitud.fechA_INICIO);
        fechaInicial.setHours(0, 0, 0, 0);
        const fechaCorte = new Date(new Date());
        fechaCorte.setHours(0, 0, 0, 0);
        const nuevaFecha = new Date(data.fecha);
        nuevaFecha.setHours(0, 0, 0, 0);
        this.solicitud.fechA_FIN = nuevaFecha;
      }
    }
  }

  async mostrarComentarios() {
    const modal = await this.modalCtrl.create({
      component: ComentariosPage,
      componentProps: {
        id: this.solicitud.id,
        proceso: 'SAL',
        estado: this.solicitud.estado,
      },
      mode: 'ios',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    this.cargarComentarios();
  }
  async cargarComentarios() {
    const comentarios =
      await this.comentariosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.solicitud.id,
        'SAL'
      );
    this.comentarios = comentarios;
  }
}
