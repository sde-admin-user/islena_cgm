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
import { DoughnutChartComponent } from './doughnut-chart/doughnut-chart.component';
import { LineChartComponent } from './line-chart/line-chart.component';
import { TarjetaDebitoCreditoComponent } from './tarjeta-debito-credito/tarjeta-debito-credito.component';
import { AlertMessageComponent } from './alert-message/alert-message.component';
import { CalculatorSectionComponent } from './calculator-section/calculator-section.component';



@NgModule({
  declarations: [
  PiePaginaComponent,
  EncabezadoComponent,
  PiePaginaInicioComponent,
  DoughnutChartComponent,
  LineChartComponent,
  TarjetaDebitoCreditoComponent,
  AlertMessageComponent,
  CalculatorSectionComponent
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
    PiePaginaInicioComponent,
    DoughnutChartComponent,
  LineChartComponent,
  TarjetaDebitoCreditoComponent,
  AlertMessageComponent,
  CalculatorSectionComponent
  ],

})
export class ComponentModule { }

