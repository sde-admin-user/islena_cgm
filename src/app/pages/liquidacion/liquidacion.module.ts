import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LiquidacionPageRoutingModule } from './liquidacion-routing.module';

import { LiquidacionPage } from './liquidacion.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LiquidacionPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [LiquidacionPage]
})
export class LiquidacionPageModule {}
