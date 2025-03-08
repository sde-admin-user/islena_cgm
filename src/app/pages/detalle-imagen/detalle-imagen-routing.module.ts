import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DetalleImagenPage } from './detalle-imagen.page';

const routes: Routes = [
  {
    path: '',
    component: DetalleImagenPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DetalleImagenPageRoutingModule {}
