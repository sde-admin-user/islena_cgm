import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CentrosDeCostosPageRoutingModule } from './centros-de-costos-routing.module';

import { CentrosDeCostosPage } from './centros-de-costos.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CentrosDeCostosPageRoutingModule
  ],
  declarations: [CentrosDeCostosPage]
})
export class CentrosDeCostosPageModule {}
