import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { InicioPage } from './inicio.page';
import { ExcedentesPageModule } from '../excedentes/excedentes.module';
 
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
        loadChildren: () => import('../mis-gastos/mis-gastos.module').then((m) => m.MisGastosPageModule),
      },
      {
        path: 'sobrantes',
        loadChildren: () => import('../sobrantes/sobrantes.module').then((m) => m.SobrantesPageModule),
      },
      {
        path: 'solicitudes',
        loadChildren: () => import('../solicitudes/solicitudes.module').then((m) => m.SolicitudesPageModule),
      },
      {
        path: 'excedentes',
        loadChildren: () => import('../excedentes/excedentes.module').then((m) => m.ExcedentesPageModule),
      },
      {
        path: 'devoluciones',
        loadChildren: () => import('../devoluciones/devoluciones.module').then((m) => m.DevolucionesPageModule),
      },
      {
        path: 'centro-costo',
        loadChildren: () => import('../centro-costo/centro-costo.module').then((m) => m.CentroCostoPageModule),
      },
      {
        path: 'liquidaciones',
        loadChildren: () => import('../liquidaciones/liquidaciones.module').then((m) => m.LiquidacionesPageModule),
      },
      {
        path: 'historial',
        loadChildren: () => import('../historial/historial.module').then((m) => m.HistorialPageModule),
      },
      {
        path: 'estados-cuenta',
        loadChildren: () => import('../estados-cuenta/estados-cuenta.module').then((m) => m.EstadosCuentaPageModule),
      },
    ],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InicioPageRoutingModule {}
