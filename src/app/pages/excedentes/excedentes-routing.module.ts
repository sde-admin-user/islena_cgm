import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ExcedentesPage } from './excedentes.page';

const routes: Routes = [
  {
    path: '',
    component: ExcedentesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExcedentesPageRoutingModule {}
