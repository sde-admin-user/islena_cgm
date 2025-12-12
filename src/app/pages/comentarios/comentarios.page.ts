import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { ComentariosProcesosService } from 'src/app/services/comentarios-procesos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-comentarios',
  templateUrl: './comentarios.page.html',
  styleUrls: ['./comentarios.page.scss'],
})
export class ComentariosPage implements OnInit {
  @Input() id;
  @Input() proceso;
  @Input() estado;
  comentarios: any[] = [];
  agregarComentario = false;
  comentario = {
    id: null,
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_REFERENCIA: null,
    comentario: null,
    proceso: null,
    fecha: new Date(),
  };
  constructor(
    public modalCtrl: ModalController,
    public comentatiosProcesosService: ComentariosProcesosService,
    public usuariosService: UsuariosService,
    public alertasSerice: AlertasService
  ) {}

  ngOnInit() {
    this.comentario.iD_REFERENCIA = this.id;
    this.comentario.proceso = this.proceso;
    this.cargarComentarios();
  }

  regresar() {
    this.modalCtrl.dismiss();
  }

  async cargarComentarios() {
    const comentarios =
      await this.comentatiosProcesosService.syncGetComentariosProcesoByIdToPromise(
        this.id,
        this.proceso
      );
    this.comentarios = comentarios;
    console.log('comentarios', comentarios);
  }

  postComentario() {
    if (!this.comentario.comentario) {
      this.alertasSerice.message(
        environment.appName,
        'Debes de agregar un comentario para continuar!'
      );
      return;
    }
    console.log(this.comentario, 'this.comentario');
    this.comentatiosProcesosService
      .syncPostComentarioProcesoToPromise(this.comentario)
      .then(
        (resp) => {
          this.cargarComentarios();
          this.agregarComentario = false;
          this.comentario = {
            id: null,
            iD_USUARIO: this.usuariosService.usuario.id,
            iD_REFERENCIA: this.id,
            comentario: null,
            proceso: this.proceso,
            fecha: new Date(),
          };
        },
        (error) => {
          console.log('error', error);
        }
      );
  }

  async eliminarComentario(comentario) {
    await this.comentatiosProcesosService.syncDeleteComentarioProcesoToPromise(
      comentario.id
    );
    this.cargarComentarios();
  }
}
