import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { Correo } from 'src/app/models/correo';
import { Excedentes } from 'src/app/models/excedentes';
import { LineaAnticipo } from 'src/app/models/lineaAnticipo';
import { Sobrantes } from 'src/app/models/sobrantes';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { ControlGastosService } from 'src/app/services/control-gastos.service';
import { EmailService } from 'src/app/services/email.service';
import { ExcedentesService } from 'src/app/services/excedentes.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { SobrantesService } from 'src/app/services/sobrantes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-formulario-liquidacion',
  templateUrl: './formulario-liquidacion.page.html',
  styleUrls: ['./formulario-liquidacion.page.scss'],
})
export class FormularioLiquidacionPage implements OnInit {
  sobrante: Sobrantes = {
    id: null,
    estado: 'RA',
    iD_USUARIO: this.usuariosService.usuario.id,
    usuario: this.usuariosService.usuario.usuario,
    usuariO_APROBADOR: null,
    asiento: this.anticiposService.vistaAnticipo
      ? this.anticiposService.vistaAnticipo.numerO_TRANSACCION
      : null,
    metodO_DEVOLUCION: null,
    cuenta: null,
    telefono: null,
    justificacion: 'Sobrante',
    descripcion: 'descripcion',
    adjunto: null,
    monto: 0,
    observaciones: null,
  };
  excedente: Excedentes = {
    id: null,
    estado: 'RA',
    usuario: this.usuariosService.usuario.usuario,
    usuariO_APROBADOR: null,
    asiento: this.anticiposService.vistaAnticipo
      ? this.anticiposService.vistaAnticipo.numerO_TRANSACCION
      : null,
    metodO_DEVOLUCION: null,
    cuenta: null,
    telefono: null,
    justificacion: 'Excedente',
    descripcion: 'descripcion',
    adjunto: null,
    monto: 0,
    observaciones: null,
  };
  lineaAnticipo: LineaAnticipo;
  metodoDevolucion = [
    { id: 'S', valor: 'Sinpe' },
    { id: 'T', valor: 'Transferencia' },
    { id: 'D', valor: 'Deposito' },
  ];
  constructor(
    public modalCtrl: ModalController,
    public usuariosService: UsuariosService,
    public anticiposService: AnticiposService,
    public controlGastosService: ControlGastosService,
    public alertasService: AlertasService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public sobrantesService: SobrantesService,
    public emailService: EmailService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public cd: ChangeDetectorRef,
    public excedentesService: ExcedentesService
  ) {}

  ngOnInit() {
    if (this.anticiposService.vistaAnticipo.excedente > 0) {
      this.excedente.monto = this.anticiposService.vistaAnticipo.excedente;
    }
    console.log(
      'this.anticiposService.vistaAnticipo',
      this.anticiposService.vistaAnticipo
    );
    if (this.anticiposService.vistaAnticipo.restante > 0) {
      this.sobrantesService
        .syncGetSobranteAnticipoUsuarioToPromise(
          this.sobrante.iD_USUARIO,
          this.anticiposService.vistaAnticipo.numerO_TRANSACCION
        )
        .then((resp) => {
          if (resp[0]) {
            this.sobrante = resp[0];
          }
        });
    }

    if (this.anticiposService.vistaAnticipo.excedente > 0) {
      // this.excedentesService.syncGetExcedenteAnticipoUsuarioToPromise(this.excedente.usuario,this.anticiposService.vistaAnticipo.numerO_TRANSACCION).then( resp =>{
      //   if(resp[0]){
      //     this.excedente = resp[0]
      //   }
      // })
    }
  }
  regresar() {
    this.modalCtrl.dismiss();
  }

  metodoPagoExcedente(fLiquidacion: NgForm) {
    console.log('fLiquidacion', fLiquidacion);
    console.log(
      'fLiquidacion.value.metodoDevolucion',
      fLiquidacion.value.metodoDevolucion
    );
    this.excedente.metodO_DEVOLUCION = fLiquidacion.value.metodoDevolucion;
    this.cd.detectChanges();
  }
  async liquidarGastos() {
    this.controlGastosService.anticipoLiquidado = true;
    if (this.anticiposService.vistaAnticipo) {
      let email: Correo = {
        toEmail: 'nelson@sde.cr',
        file: null,
        subject:
          '🔔 Aprobación de Línea de Gasto - Anticipo # ' +
          this.anticiposService.vistaAnticipo.id,
        body: `
          <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
            <p>Estimado/a,</p>

            <p>Se requiere su aprobación para la línea de gasto asociada al siguiente anticipo:</p>

            <ul>
              <li><strong>ID del Anticipo:</strong> #${this.anticiposService.vistaAnticipo.id}</li>
              <li><strong>Transacción:</strong> ${this.anticiposService.vistaAnticipo.numerO_TRANSACCION}</li>
            </ul>

            <p>Por favor, revise y gestione la aprobación en el sistema.</p>

            <p>Si tiene alguna consulta, puede comunicarse con:</p>

            <p>
              📧 <strong>Correo de Soporte:</strong> <a href="mailto:nmorera@sde.cr" style="color: #007bff;">nmorera@sde.cr</a>
            </p>

            <p>Gracias por su pronta atención.</p>

            <p>Saludos cordiales,</p>

            <p><strong>[Nombre del Equipo de Soporte]</strong><br>
            [Nombre de la Plataforma/Servicio]</p>
          </div>
        `,
      };

      // if(this.anticiposService.vistaAnticipo.restante > 0 ){
      //   this.sobrante.cuenta =  fLiquidacion.value.cuenta;
      //   this.sobrante.telefono =  fLiquidacion.value.telefono;
      // }else if(this.anticiposService.vistaAnticipo.excedente > 0){
      //   this.excedente.cuenta =  fLiquidacion.value.cuenta;
      //   this.excedente.telefono =  fLiquidacion.value.telefono;
      // }
      this.lineaAnticipo.restante =
        this.anticiposService.vistaAnticipo.restante;
      this.lineaAnticipo.utilizado =
        this.anticiposService.vistaAnticipo.utilizado;

      //  this.alertasService.presentaLoading('Liquidando gastos..')
      this.lineaAnticipo.estado = 'RA';

      let anticipo: any =
        await this.anticiposService.syncPutLineaAnticipoToPromise(
          this.lineaAnticipo
        );
      this.anticiposService.anticipo = anticipo;
      this.sobrante.monto = this.anticiposService.vistaAnticipo.restante;
      if (
        this.anticiposService.vistaAnticipo.estado == 'P' &&
        this.anticiposService.vistaAnticipo.restante > 0
      )
        await this.sobrantesService.syncPostSobranteToPromise(this.sobrante);
      if (
        this.anticiposService.vistaAnticipo.estado == 'R' &&
        this.anticiposService.vistaAnticipo.restante > 0
      )
        await this.sobrantesService.syncPutSobranteToPromise(this.sobrante);

      if (
        this.anticiposService.vistaAnticipo.estado == 'P' &&
        this.anticiposService.vistaAnticipo.excedente > 0
      )
        await this.excedentesService.syncPostExcedenteToPromise(this.excedente);
      if (
        this.anticiposService.vistaAnticipo.estado == 'R' &&
        this.anticiposService.vistaAnticipo.excedente > 0
      )
        await this.excedentesService.syncPutExcedenteToPromise(this.excedente);
      let gastos =
        await this.gastosConAnticipoService.getUsuarioGastosConAnticipoEstadoToPromise(
          this.anticiposService.vistaAnticipo.iD_LINEA,
          'P'
        );
      gastos.forEach(async (element, index) => {
        if (this.anticiposService.vistaAnticipo.estado == 'P') {
          element.estado = 'RA';
        }
        if (element.estado == 'R') {
          element.estado = 'RA';
        }
        await this.gastosConAnticipoService.syncPutGastoConAnticipoToPromise(
          element
        );

        if (index == gastos.length - 1) {
          this.emailService.syncPostEmailToPromise(email).then(
            async (resp) => {
              this.controlGastosService.limpiarDatos();
              await this.controlGastosService.syncTiposGastos();
              this.controlGastosService.gastoSinAnticipo = false;
              await this.controlGastosService.sincronizarGastos();
              this.modalCtrl.dismiss(true);
              this.alertasService.loadingDissmiss();
              this.alertasService.message(
                'SD1 Móvil',
                'Liquidación enviada!..'
              );
            },
            (error) => {
              this.alertasService.loadingDissmiss();
              this.alertasService.message(
                'SD1 Móvil',
                'Lo sentimos algo salio mal..'
              );
            }
          );
        }
      });
    }
  }
}
