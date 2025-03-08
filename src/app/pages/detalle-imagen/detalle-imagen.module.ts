import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DetalleImagenPageRoutingModule } from './detalle-imagen-routing.module';

import { DetalleImagenPage } from './detalle-imagen.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DetalleImagenPageRoutingModule
  ],
  declarations: [DetalleImagenPage]
})
export class DetalleImagenPageModule {}
