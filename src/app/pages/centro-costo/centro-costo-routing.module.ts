import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CentroCostoPage } from './centro-costo.page';

const routes: Routes = [
  {
    path: '',
    component: CentroCostoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CentroCostoPageRoutingModule {}
