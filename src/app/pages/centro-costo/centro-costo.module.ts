import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CentroCostoPageRoutingModule } from './centro-costo-routing.module';

import { CentroCostoPage } from './centro-costo.page';
import { ComponentModule } from 'src/app/components/component.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CentroCostoPageRoutingModule,
    ComponentModule  
  ],
  declarations: [CentroCostoPage]
})
export class CentroCostoPageModule {}
