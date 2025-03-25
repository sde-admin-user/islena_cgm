import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MisTarjetasPage } from './mis-tarjetas.page';

const routes: Routes = [
  {
    path: '',
    component: MisTarjetasPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MisTarjetasPageRoutingModule {}
