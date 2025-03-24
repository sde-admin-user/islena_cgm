import { NgModule } from '@angular/core';
import { CommonModule, LowerCasePipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { PiePaginaComponent } from './pie-pagina/pie-pagina.component';
import { NgChartsModule } from 'ng2-charts';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EncabezadoComponent } from './encabezado/encabezado.component';
import { PiePaginaInicioComponent } from './pie-pagina-inicio/pie-pagina-inicio.component';
import { PipesModule } from '../pipes/pipes.module';



@NgModule({
  declarations: [
  PiePaginaComponent,
  EncabezadoComponent,
  PiePaginaInicioComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    RouterModule,
    NgChartsModule,
    ReactiveFormsModule,
    FormsModule,
    LowerCasePipe,
    PipesModule
  ],
  exports: [
    PiePaginaComponent,
    EncabezadoComponent,
    PiePaginaInicioComponent
  ],

})
export class ComponentModule { }

