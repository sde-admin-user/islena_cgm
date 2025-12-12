import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ListaGastosPageRoutingModule } from './lista-gastos-routing.module';

import { ListaGastosPage } from './lista-gastos.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ListaGastosPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [ListaGastosPage]
})
export class ListaGastosPageModule {}
