import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SobrantePage } from './sobrante.page';

const routes: Routes = [
  {
    path: '',
    component: SobrantePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SobrantePageRoutingModule {}
