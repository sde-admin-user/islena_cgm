import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';
import { environment } from 'src/environments/environment';
import { ListaAnticiposPage } from '../lista-anticipos/lista-anticipos.page';
import { ListaPeriodosPage } from '../lista-periodos/lista-periodos.page';
import { AlertasService } from 'src/app/services/alertas.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { EmailService } from 'src/app/services/email.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { Correo } from 'src/app/models/correo';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';

@Component({
  selector: 'app-lista-gastos',
  templateUrl: './lista-gastos.page.html',
  styleUrls: ['./lista-gastos.page.scss'],
})
export class ListaGastosPage implements OnInit {
  @ViewChild('segmentContainer', { static: false })
  segmentContainer!: ElementRef;
  scrollCheckTimeout: any;
  showLeftArrow = false;
  showRightArrow = true; // Start as visible
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  tipo = null;
  tab = 'I';
  tipoGasto = 'A';
  constructor(
    public servicioCompartidoService: ServicioCompartidoService,
    public modalCtrl: ModalController,
    public router: Router,
    public route: ActivatedRoute,
    public alertasService: AlertasService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public usuariosService: UsuariosService,
    public lineasAnticiposService: LineasAnticiposService,
    public anticiposService: AnticiposService,
    public emailService: EmailService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService
  ) {}

  async ngOnInit() {
    this.servicioCompartidoService.resetearDatos();
    this.cargarDatos();
  }
  ngAfterViewChecked() {
    this.checkSegmentScrollDebounced();
  }

  checkSegmentScrollDebounced() {
    clearTimeout(this.scrollCheckTimeout);
    this.scrollCheckTimeout = setTimeout(() => {
      this.checkSegmentScroll();
    }, 100);
  }

  checkSegmentScroll() {
    const el = this.segmentContainer?.nativeElement;
    if (!el) {
      return;
    }

    const scrollLeft = el.scrollLeft;
    const clientWidth = el.clientWidth;
    const scrollWidth = el.scrollWidth;

    this.showLeftArrow = scrollLeft > 5;

    const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 5;
    this.showRightArrow = !isAtEnd;
  }

  scrollSegment(direction: 'left' | 'right') {
    const el = this.segmentContainer?.nativeElement;
    if (!el) {
      return;
    }

    const amount = 100;
    el.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });

    setTimeout(() => this.checkSegmentScroll(), 300);
  }

  regresar() {
    this.router.navigateByUrl('/inicio/menu', { replaceUrl: true });
  }

  async cargarDatos() {
    await this.alertasService.presentaLoading('Cargando datos...');
    this.servicioCompartidoService.resetearDatos();
    this.route.params.subscribe(async (params: Params) => {
      //  this.id = params.id;
      this.tipo = params.tipo;

      if (this.tipo === 'A') {
        await this.servicioCompartidoService.cargarAnticipos();
        if (!this.servicioCompartidoService.anticipo) {
          this.servicioCompartidoService.resetData();
          this.servicioCompartidoService.cargaFinalizada = true;
          await this.alertasService.loadingDissmiss();
          return;
        }
        console.log('this.servicioCompartidoService.anticipo',this.servicioCompartidoService.anticipo);
        await this.servicioCompartidoService.cargarGastosAnticipos(
          this.servicioCompartidoService.anticipoLinea.iD_LINEA,
          this.tab
        );
      } else {
        await this.servicioCompartidoService.cargarPeriodos(this.tab);
      }

      await this.alertasService.loadingDissmiss();
      this.servicioCompartidoService.cargaFinalizada = true;
      // console.log('id', this.id);
      console.log('tipo', this.tipo);
    });
  }

  nuevoGasto() {
    if (this.tipo === 'A') {
      this.servicioCompartidoService.nuevoGastoAnticipo();
    } else {
      this.servicioCompartidoService.nuevoGastoSinAnticipo();
    }
  }

  eliminarGasto(gasto) {
    if (this.tipo === 'A') {
      this.servicioCompartidoService.deleteGastoConAnticipo(gasto);
    } else {
      this.servicioCompartidoService.deleteGastoSinAnticipo(
        gasto,
        gasto.metodO_DE_PAGO
      );
    }
  }
  buscar() {
    if (this.tipo === 'A') {
      this.listaAnticipos();
    } else {
      this.listaPeriodos();
    }
  }
  async listaAnticipos() {
    const modal = await this.modalCtrl.create({
      component: ListaAnticiposPage,
      mode: 'ios',
      initialBreakpoint: 0.55,
      breakpoints: [0, 0.25, 0.5, 0.75],
    });

    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      const anticipo = data.anticipo;
      const vistaAnticipo = data.vistaAnticipo;
      this.servicioCompartidoService.anticipo = anticipo;
      this.servicioCompartidoService.anticipoLinea = vistaAnticipo;
      console.log('anticipo', anticipo);
      console.log('vistaAnticipo', vistaAnticipo);
    }
  }
  async listaPeriodos() {
    const modal = await this.modalCtrl.create({
      component: ListaPeriodosPage,
      mode: 'ios',
      initialBreakpoint: 0.55,
      breakpoints: [0, 0.25, 0.5, 0.75],
    });

    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data !== undefined) {
      const periodo = data.periodo;
      const usuarioPeriodo = data.usuarioPeriodo;
      console.log('periodo', periodo);
      console.log('usuarioPeriodo', usuarioPeriodo);
      this.servicioCompartidoService.periodoActual = periodo;
    }
  }
  async segmentChange($event) {
    if (!this.servicioCompartidoService.anticipo && !this.servicioCompartidoService.periodoActual) {
      return;
    }
    await this.alertasService.presentaLoading('Cargando datos...');
    if (this.tipo === 'A') {
      await this.servicioCompartidoService.cargarGastosAnticipos(
        this.servicioCompartidoService.anticipoLinea.iD_LINEA,
        this.tab
      );
    } else {
      await this.servicioCompartidoService.cargarPeriodos(this.tab);
    }
    await this.alertasService.loadingDissmiss();
  }

  async filtrarPorTipoGasto($event) {
    this.servicioCompartidoService.cargaFinalizada = false;
    this.servicioCompartidoService.listaGastos = [];
    await this.servicioCompartidoService.cargarPeriodos(
      this.tab,
      this.tipoGasto
    );
  }

  async finalizarLiquidacion() {
    const id =
      this.tipo === 'A'
        ? this.servicioCompartidoService.anticipoLinea.iD_LINEA
        : this.servicioCompartidoService.periodoActual.id;
    if (this.tipo === 'A') {
      if(this.servicioCompartidoService.anticipoLinea.restante > 0){
        this.router.navigateByUrl('/inicio/sobrante/' + id);
      }else {
        this.liquidacionAnticipoSinRestate();
      }

    } else {
      this.liquidarGastosSinAnticipo();
    }
  }

  crearCorreoLiquidacionAnticipo(toEmail: string, anticipo: any): Correo {
    const subject = `Liquidación Anticipo #${anticipo.id}`;
    const body = `
      <p>Estimado/a,</p>
      <p>Por favor, proceda a liquidar el siguiente anticipo:</p>
      <ul>
        <li><strong>ID Anticipo:</strong> ${anticipo.id}</li>
        <li><strong>Transacción:</strong> ${anticipo.numerO_TRANSACCION}</li>
      </ul>
      <p>Gracias por su atención.</p>
      <p>Contacto: ${toEmail}</p>
    `;

    return {
      toEmail,
      file: null,
      subject,
      body,
    };
  }
  async liquidacionAnticipoSinRestate(){
    await this.alertasService.presentaLoading('Guardando cambios...');
    const email: Correo = this.crearCorreoLiquidacionAnticipo('nelson@sde.cr', this.servicioCompartidoService.anticipoLinea);
    this.servicioCompartidoService.anticipoLinea.estado  = 'RA';
   await this.anticiposService.syncPutLineaAnticipoToPromise(this.servicioCompartidoService.anticipoLinea);

  const gastos = await  this.gastosConAnticipoService.
  getUsuarioGastosConAnticipoEstadoToPromise(this.servicioCompartidoService.anticipoLinea.id, 'P');

  gastos.forEach(async (element, index) => {
if(element.estado === 'I'){
  element.estado = 'RA';
}
   await this.gastosConAnticipoService.syncPutGastoConAnticipoToPromise(element);

   if(index === gastos.length -1){
    console.log(email,'email');
    this.emailService.syncPostEmailToPromise(email).then(async (resp) =>{
      this.servicioCompartidoService.resetData();
      await this.alertasService.loadingDissmiss();
      this.alertasService.message(environment.appName, 'Liquidación enviada!..');
      this.router.navigateByUrl('/inicio/menu');
    }, error =>{
      this.alertasService.loadingDissmiss();
      this.alertasService.message('SD1 Móvil', 'Lo sentimos algo salio mal22..');
    });


   }

   });

}
async liquidarGastosSinAnticipo() {
  this.alertasService.presentaLoading('Liquidando gastos sin anticipo!...');

  let usuarios = await this.usuariosPeriodosLiquidacionesService
    .syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
      this.servicioCompartidoService.periodoActual.id
    );

  usuarios =
    usuarios.length > 0
      ? usuarios.filter(
          (u) => u.iD_USUARIO === this.usuariosService.usuario.id
        )
      : []; // 👈 se agregó `: []` para corregir la sintaxis

  console.log('usuarios', usuarios);

  if (usuarios.length > 0) {
    usuarios[0].estado = 'RA';
    await this.usuariosPeriodosLiquidacionesService.syncPutUsuarioPeriodoLiquidacionToPromise(
      usuarios[0]
    );
  }

  // ✅ Asegúrate de tener `periodosService` inyectado en tu constructor:
  // constructor(private periodosService: PeriodosService, ...) { }

  await this.gastosSinAnticipoService
    .syncGetGastosSinAnticipPeriodoUsuarioToPromise(
      this.servicioCompartidoService.periodoActual.id,
      this.usuariosService.usuario.id
    )
    .then(
      (gastos) => {
        if (gastos.length === 0) {
          return (
            this.alertasService.message(
              environment.appName,
              'No hay gastos pendientes que liquidar!'
            ),
            this.alertasService.loadingDissmiss(),
            this.modalCtrl.dismiss(true)
          );
        }

        gastos.forEach(
          async (element, index) => {
            if (element.estado === 'I' || element.estado === 'R') {
              element.estado = 'RA';
            }

            await this.gastosSinAnticipoService.syncPutGastoSinAnticipoToPromise(
              element
            );

            if (index === gastos.length - 1) {
              this.alertasService.loadingDissmiss();
              this.alertasService.message(
                environment.appName,
                'Liquidación enviada!..'
              );
              this.servicioCompartidoService.resetData();
              this.router.navigateByUrl('/inicio/menu');
            }
          },
          (error) => {
            this.alertasService.message(
              environment.appName,
              'Lo sentimos algo salió mal'
            );
            this.alertasService.loadingDissmiss();
          }
        );
      }
    );
}

}
