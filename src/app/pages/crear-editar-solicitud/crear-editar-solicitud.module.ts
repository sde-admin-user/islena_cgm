import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CrearEditarSolicitudPageRoutingModule } from './crear-editar-solicitud-routing.module';

import { CrearEditarSolicitudPage } from './crear-editar-solicitud.page';
import { ComponentModule } from 'src/app/components/component.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CrearEditarSolicitudPageRoutingModule,
    ComponentModule
  ],
  declarations: [CrearEditarSolicitudPage]
})
export class CrearEditarSolicitudPageModule {}
