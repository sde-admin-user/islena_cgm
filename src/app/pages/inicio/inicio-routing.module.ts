import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InicioPage } from './inicio.page';

const routes: Routes = [
  {
    path: '',
    component: InicioPage,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'menu',
      },
      {
        path: 'solicitudes',
        loadChildren: () =>
          import('../solicitudes/solicitudes.module').then(
            (m) => m.SolicitudesPageModule
          ),
      },
      {
        path: 'mis-tarjetas',
        loadChildren: () =>
          import('../mis-tarjetas/mis-tarjetas.module').then(
            (m) => m.MisTarjetasPageModule
          ),
      },
      {
        path: 'liquidaciones',
        loadChildren: () =>
          import('../liquidaciones/liquidaciones.module').then(
            (m) => m.LiquidacionesPageModule
          ),
      },
      {
        path: 'menu',
        loadChildren: () =>
          import('../menu/menu.module').then((m) => m.MenuPageModule),
      },
      {
        path: 'lista-gastos/:tipo',
        loadChildren: () =>
          import('../lista-gastos/lista-gastos.module').then(
            (m) => m.ListaGastosPageModule
          ),
      },
      {
        path: 'liquidacion/:tipo/:id',
        loadChildren: () => import('../liquidacion/liquidacion.module').then( m => m.LiquidacionPageModule)
      },
      {
        path: 'sobrante/:id',
        loadChildren: () => import('../sobrante/sobrante.module').then( m => m.SobrantePageModule)
      },
      {
        path: 'faltante/:id',
        loadChildren: () => import('../faltante/faltante.module').then( m => m.FaltantePageModule)
      },
      {
        path: 'excedente/:id',
        loadChildren: () => import('../excedente/excedente.module').then( m => m.ExcedentePageModule)
      },
      {
        path: 'estados-de-cuenta/:id',
        loadChildren: () => import('../estados-de-cuenta/estados-de-cuenta.module').then( m => m.EstadosDeCuentaPageModule)
      }

    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InicioPageRoutingModule {}
