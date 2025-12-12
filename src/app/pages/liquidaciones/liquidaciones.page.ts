import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-liquidaciones',
  templateUrl: './liquidaciones.page.html',
  styleUrls: ['./liquidaciones.page.scss'],
})
export class LiquidacionesPage {
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  liquidaciones: any[] = [];
  periodos: any[] = [];
  anticipos: any[] = [];
  constructor(
    public modalCtrl: ModalController,
    public usuariosService: UsuariosService,
    public anticiposService: AnticiposService,
    public alertasService: AlertasService,
    public periodosLiquidacionesService: PeriodosLiquidacionesService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService,
    public servicioCompartidoService: ServicioCompartidoService,
    public router: Router
  ) {}

  async ionViewWillEnter() {
    await this.cargarPeriodos();
    await this.cargarAnticipos();
    this.liquidaciones = [];
    for (const periodo of this.periodos) {
      const liquidacion = {
        id: periodo.id,
        tipo: 'GSA',
        detalle: periodo.detalle,
        fechA_INICIAL: periodo.fechA_INICIAL,
        fechA_FINAL: periodo.fechA_FINAL,
        moneda: periodo.moneda,
        estado: periodo.estado,
      };
      this.liquidaciones.push(liquidacion);
    }

    for (const anticipo of this.anticipos) {
      console.log('anticip33o',anticipo)
      const liquidacion = {
        id: anticipo.id,
        tipo: 'GA',
        detalle: anticipo.detalle,
        fechA_INICIAL: anticipo.fechA_INICIAL,
        fechA_FINAL: anticipo.fechA_FINAL,
        moneda: anticipo.moneda,
        estado: anticipo.estado,
      };
      this.liquidaciones.push(liquidacion);
    }

    console.log('liquidaciones', this.liquidaciones);
  }
  async cargarPeriodos() {
    this.periodos = [];
    const periodos: any[] =
      await this.periodosLiquidacionesService.syncGetPeriodoLiquidacionesToPromise2();
console.log('periodos',periodos);
    for (const periodo of periodos) {
      const usuariosPeriodo =
        await this.usuariosPeriodosLiquidacionesService.syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
          periodo.id
        );
console.log('usuariosPeriodo',usuariosPeriodo)
      const indexUsuario = usuariosPeriodo.findIndex(
        (u) => u.iD_USUARIO === this.usuariosService.usuario.id
      );

      if (indexUsuario >= 0 || periodo.niveL_VISIBILIDAD === 'PU') {
        this.periodos.push(periodo);
      }
      console.log('periodos', this.periodos);
    }
  }

  async cargarAnticipos() {
    try {
      this.anticipos = [];
      const usuarioAnticipos =
        await this.anticiposService.syncGetUsuarioAnticiposHistorial(
          this.usuariosService.usuario.usuario
        );
console.log('usuarioAnticipos',usuarioAnticipos);
      if (!usuarioAnticipos || usuarioAnticipos.length === 0) {
        console.warn('No se encontraron anticipos.');
        return;
      }
      for (const usuarioAnticipo of usuarioAnticipos) {
        const anticipo = await this.anticiposService.syncGetUsuarioAnticipoBYId(
          usuarioAnticipo.id
        );
        anticipo[0].estado =  usuarioAnticipo.estado;
        this.anticipos = this.anticipos.concat(anticipo);
      }
      console.log('anticipos222', this.anticipos);
    } catch (error) {
      console.error('Error al cargar anticipos:', error);
    }
  }
  regresar() {
    this.router.navigateByUrl('/inicio/menu');
  }
  detalleLiquidacion(liquidacion) {
    this.router.navigateByUrl(
      '/inicio/liquidacion/' + liquidacion.tipo + '/' + liquidacion.id,
      { replaceUrl: true }
    );
  }
}
