import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ColonesPipe } from './colones.pipe';
import { FiltroPipe } from './filtro.pipe';
import { SucursalesPipe } from './sucursales.pipe';
import { CortarTextoPipe } from './cortar-texto.pipe';
import { UsuariosPipe } from './usuarios.pipe';



@NgModule({
  declarations: [ColonesPipe,FiltroPipe,SucursalesPipe,CortarTextoPipe,UsuariosPipe],
  exports: [ColonesPipe, DatePipe,FiltroPipe,SucursalesPipe,CortarTextoPipe,UsuariosPipe],
  imports: [
    CommonModule
  ]
})
export class PipesModule { }
