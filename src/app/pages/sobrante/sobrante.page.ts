import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Correo } from 'src/app/models/correo';
import { Sobrantes } from 'src/app/models/sobrantes';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { AprobadoresService } from 'src/app/services/aprobadores.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { EmailService } from 'src/app/services/email.service';
import { ExcedentesService } from 'src/app/services/excedentes.service';
import { FlujoAnticiposService } from 'src/app/services/flujo-anticipos.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { PlantillasService } from 'src/app/services/plantillas.service';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';
import { SobrantesService } from 'src/app/services/sobrantes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-sobrante',
  templateUrl: './sobrante.page.html',
  styleUrls: ['./sobrante.page.scss'],
})
export class SobrantePage implements OnInit {
  id = null;
  sobrante: any = {
    id: null,
    estado: 'RA',
    iD_USUARIO: this.usuariosService.usuario.id,
    iD_LINEA_ANTICIPO:null,
    usuario: this.usuariosService.usuario.usuario,
    usuariO_APROBADOR: null,
    asiento: null,
    metodO_DEVOLUCION: null,
    cuenta: null,
    telefono: null,
    justificacion: 'Sobrante',
    descripcion: 'descripcion',
    adjunto: null,
    monto: 0,
    observaciones: null,
    fechA_CREACION: new Date(),
  };
  metodoDevolucion = [
    { id: 'S', valor: 'Sinpe' },
    { id: 'T', valor: 'Transferencia' },
    { id: 'D', valor: 'Deposito' },
  ];
  constructor(
    public servicioCompartidoService: ServicioCompartidoService,
    public usuariosService: UsuariosService,
    public controlGastosService: ControlGastosService,
    public anticiposService: AnticiposService,
    public sobrantesService: SobrantesService,
    public excedentesService: ExcedentesService,
    public alertasService: AlertasService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public emailService: EmailService,
    public servicioCompartido: ServicioCompartidoService,
    public router: Router,
    public route: ActivatedRoute,
    public plantillasService: PlantillasService,
    public fjujoAprobacionesService: FlujoAnticiposService,
    public aprobadoresService: AprobadoresService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(async (params: Params) => {
      this.id = params.id;
      this.sobrante.iD_LINEA_ANTICIPO = this.id;
      const sobrante =
        await this.sobrantesService.syncGetSobranteUsuarioToPromise(this.id);
      console.log(
        'sobrante',
        sobrante,
        'anticipo',
        this.servicioCompartidoService.anticipo
      );
      if (sobrante.length > 0) {
        this.sobrante = sobrante[0];
      } else {
        if (this.servicioCompartidoService.anticipo) {
          this.sobrante.asiento =
            this.servicioCompartidoService.anticipo.numerO_TRANSACCION;
        }
      }
      console.log(
        'this.id',
        this.id,
        this.servicioCompartidoService.anticipoLinea,
        this.servicioCompartidoService.anticipo
      );
    });
  }
  regresar() {
    this.router.navigateByUrl('/inicio/lista-gastos/A', {
      replaceUrl: true,
    });
  }

  onChange() {
    if (
      this.sobrante.metodO_DEVOLUCION === 'T' ||
      this.sobrante.metodO_DEVOLUCION === 'D'
    ) {
      this.sobrante.telefono = null;
    } else {
      this.sobrante.cuenta = null;
    }
  }

  async enviarCorreos() {
    for (let a = 0; a < this.aprobadoresService.aprobadores.length; a++) {
      const email = this.plantillasService.enviarLiquidacionAnticipo(
        this.aprobadoresService.aprobadores[a].correo,
        this.usuariosService.usuario.correo,
        this.servicioCompartidoService.anticipoLinea
      );
      await this.emailService.syncPostEmailToPromise(email);
    }
  }

  async liquidarGastos() {
    if (!this.servicioCompartido.anticipoLinea) {
      return;
    }

    if (!this.sobrante.metodO_DEVOLUCION) {
      this.alertasService.message(
        environment.appName,
        'Debes seleccionar un método de devolución antes de continuar.'
      );
      return;
    }
    if (
      (this.sobrante.metodO_DEVOLUCION === 'T' && !this.sobrante.cuenta) ||
      (this.sobrante.metodO_DEVOLUCION === 'D' && !this.sobrante.cuenta)
    ) {
      this.alertasService.message(
        environment.appName,
        'Debes de ingresar una cuenta antes de continuar!'
      );
      return;
    }

    if (this.sobrante.metodO_DEVOLUCION === 'S' && !this.sobrante.telefono) {
      this.alertasService.message(
        environment.appName,
        'Debes de ingresar el teléfono antes de continuar!'
      );
      return;
    }
    this.alertasService.presentaLoading('Liquidando gastos..');

    const { anticipoLinea, anticipo } = this.servicioCompartido;

    let linea: any =
      await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
        anticipoLinea.iD_LINEA
      );

    if (linea.length > 0) {
      linea = linea[0];
      linea.estado = 'RA';
      console.log('anticipoLinea', linea);

      await this.anticiposService.syncPutLineaAnticipoToPromise(linea);
    }

    this.sobrante.monto = anticipoLinea.restante;

    const { estado, restante } = anticipoLinea;
    const noTieneSobrante = !this.sobrante.id;
    const tieneSobrante = !!this.sobrante.id;
    const esEstadoValido = ['R', 'P', 'RA'].includes(estado);

    // Crear sobrante si no existe y cumple condiciones
    if (esEstadoValido && restante > 0 && noTieneSobrante) {
      await this.sobrantesService.syncPostSobranteToPromise(this.sobrante);
    }

    // Actualizar sobrante si existe y es válido
    if (estado === 'R' && restante > 0 && tieneSobrante) {
      await this.sobrantesService.syncPutSobranteToPromise(this.sobrante);
    }

    const gastos =
      await this.gastosConAnticipoService.getGastosLineaAnticipoUsuariooPromise(
        linea.id,
        this.usuariosService.usuario.usuario
      );
      console.log('gastos',gastos)
    if (gastos.length === 0) {
      await this.enviarCorreos();
      this.servicioCompartido.resetData();
      await this.alertasService.loadingDissmiss();
      this.alertasService.message(
        environment.appName,
        'Liquidación enviada!..'
      );
      this.router.navigateByUrl('/inicio/menu');
    }
    for (let index = 0; index < gastos.length; index++) {
      const gasto = gastos[index];
      console.log('gasto',gasto);

      if (gasto.estado == "P" || gasto.estado == "R" || gasto.estado == "I") {
        gasto.estado = 'RA';
      }
      // gasto.estado = 'RA';
      await this.gastosConAnticipoService.syncPutGastoConAnticipoToPromise(
        gasto
      );

      const esUltimo = index === gastos.length - 1;

      if (esUltimo) {
        try {
          await this.enviarCorreos();

          this.servicioCompartido.resetData();
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            environment.appName,
            'Liquidación enviada!..'
          );
          this.router.navigateByUrl('/inicio/menu');
        } catch (error) {
          await this.alertasService.loadingDissmiss();
          this.alertasService.message(
            environment.appName,
            'Lo sentimos, algo salió mal..'
          );
        }
      }
    }
  }
}
