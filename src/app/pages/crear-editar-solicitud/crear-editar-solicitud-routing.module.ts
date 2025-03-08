import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CrearEditarSolicitudPage } from './crear-editar-solicitud.page';

const routes: Routes = [
  {
    path: '',
    component: CrearEditarSolicitudPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CrearEditarSolicitudPageRoutingModule {}
