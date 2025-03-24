import { Component, OnInit } from '@angular/core';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-lista-periodos',
  templateUrl: './lista-periodos.page.html',
  styleUrls: ['./lista-periodos.page.scss'],
})
export class ListaPeriodosPage implements OnInit {
  periodos: any[] = [];
  constructor(
    public periodosLiquidacionesService: PeriodosLiquidacionesService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService,
    public usuariosService: UsuariosService,
    public gastosSinAnticiposService: GastosSinAnticipoService,
    public modalCtrl: ModalController
  ) {}

  async ngOnInit() {
    const periodos: any[] =
      await this.periodosLiquidacionesService.syncGetPeriodoLiquidacionesToPromise();

    for (let i = 0; i < periodos.length; i++) {
      const periodo = periodos[i];
      console.log('periodo', periodo);
      const usuariosPeriodo =
        await this.usuariosPeriodosLiquidacionesService.syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
          periodo.id
        );

      let indexUsuario = usuariosPeriodo.findIndex(
        (u) => u.iD_USUARIO == this.usuariosService.usuario.id
      );
      if (indexUsuario >= 0 || periodo.niveL_VISIBILIDAD == 'PU') {
        this.periodos.push(periodos[i]);
      }

      console.log('usuariosPeriodo', usuariosPeriodo);
    }
    //  this.periodos = periodos;
    console.log('periodos', periodos);
  }
  async retornarAnticipo(periodo) {
    this.gastosSinAnticiposService.periodo = {...periodo};
    localStorage.setItem('periodo', JSON.stringify(periodo));
    const usuariosPeriodo =
      await this.usuariosPeriodosLiquidacionesService.syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
        periodo.id
      );

    let indexUsuario = usuariosPeriodo.findIndex(
      (u) => u.iD_USUARIO == this.usuariosService.usuario.id
    );
    if (indexUsuario >= 0) {
      this.gastosSinAnticiposService.usuarioPeriodo =
        {...usuariosPeriodo[indexUsuario]};
      localStorage.setItem(
        'usuarioPeriodo',
        JSON.stringify(usuariosPeriodo[indexUsuario])
      );
    }
    this.modalCtrl.dismiss({
      periodo,
      usuarioPeriodo: {...usuariosPeriodo[indexUsuario]}
    });
  }
}
