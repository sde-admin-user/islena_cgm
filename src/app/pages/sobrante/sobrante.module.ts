import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SobrantePageRoutingModule } from './sobrante-routing.module';

import { SobrantePage } from './sobrante.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SobrantePageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [SobrantePage]
})
export class SobrantePageModule {}
