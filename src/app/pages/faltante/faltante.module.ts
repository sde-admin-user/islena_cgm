import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FaltantePageRoutingModule } from './faltante-routing.module';

import { FaltantePage } from './faltante.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FaltantePageRoutingModule
  ],
  declarations: [FaltantePage]
})
export class FaltantePageModule {}
