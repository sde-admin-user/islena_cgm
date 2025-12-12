import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EstadosDeCuentaPageRoutingModule } from './estados-de-cuenta-routing.module';

import { EstadosDeCuentaPage } from './estados-de-cuenta.page';
import { ComponentModule } from 'src/app/components/component.module';
import { PipesModule } from 'src/app/pipes/pipes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EstadosDeCuentaPageRoutingModule,
    ComponentModule,
    PipesModule
  ],
  declarations: [EstadosDeCuentaPage]
})
export class EstadosDeCuentaPageModule {}
