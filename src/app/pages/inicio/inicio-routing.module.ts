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
        redirectTo: 'mis-gastos',
      },
      {
        path: 'mis-gastos',
        loadChildren: () =>
          import('../mis-gastos/mis-gastos.module').then(
            (m) => m.MisGastosPageModule
          ),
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
        loadChildren: () => import('../mis-tarjetas/mis-tarjetas.module').then( m => m.MisTarjetasPageModule)
      },
      {
        path: 'liquidaciones',
        loadChildren: () =>
          import('../liquidaciones/liquidaciones.module').then(
            (m) => m.LiquidacionesPageModule
          ),
      },
      {
        path: 'historial',
        loadChildren: () =>
          import('../historial/historial.module').then(
            (m) => m.HistorialPageModule
          ),
      }
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InicioPageRoutingModule {}
