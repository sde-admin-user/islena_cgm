import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AgregarCentroCostoPageRoutingModule } from './agregar-centro-costo-routing.module';

import { AgregarCentroCostoPage } from './agregar-centro-costo.page';
import { ComponentModule } from '../../components/component.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AgregarCentroCostoPageRoutingModule,
    ComponentModule
  ],
  declarations: [AgregarCentroCostoPage]
})
export class AgregarCentroCostoPageModule {}
