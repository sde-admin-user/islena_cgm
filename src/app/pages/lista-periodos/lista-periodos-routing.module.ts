import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ListaPeriodosPage } from './lista-periodos.page';

const routes: Routes = [
  {
    path: '',
    component: ListaPeriodosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ListaPeriodosPageRoutingModule {}
