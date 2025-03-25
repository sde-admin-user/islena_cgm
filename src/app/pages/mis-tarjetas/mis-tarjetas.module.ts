import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MisTarjetasPageRoutingModule } from './mis-tarjetas-routing.module';

import { MisTarjetasPage } from './mis-tarjetas.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MisTarjetasPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [MisTarjetasPage]
})
export class MisTarjetasPageModule {}
