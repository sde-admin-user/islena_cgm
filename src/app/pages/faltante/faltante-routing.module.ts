import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FaltantePage } from './faltante.page';

const routes: Routes = [
  {
    path: '',
    component: FaltantePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FaltantePageRoutingModule {}
