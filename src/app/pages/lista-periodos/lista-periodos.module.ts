import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ListaPeriodosPageRoutingModule } from './lista-periodos-routing.module';

import { ListaPeriodosPage } from './lista-periodos.page';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ListaPeriodosPageRoutingModule,
    PipesModule
  ],
  declarations: [ListaPeriodosPage]
})
export class ListaPeriodosPageModule {}
