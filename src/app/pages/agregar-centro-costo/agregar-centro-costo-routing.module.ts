import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AgregarCentroCostoPage } from './agregar-centro-costo.page';

const routes: Routes = [
  {
    path: '',
    component: AgregarCentroCostoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgregarCentroCostoPageRoutingModule {}
