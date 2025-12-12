import { Pipe, PipeTransform } from '@angular/core';
import { SucursalesService } from '../services/sucursales.service';

@Pipe({
  name: 'sucursales',
  pure: false // importante si estás accediendo a datos que cambian dinámicamente
})
export class SucursalesPipe implements PipeTransform {
  constructor(public sucursalesService: SucursalesService) {}

  transform(id: number): string {
    const sucursal = this.sucursalesService.sucursales.find((s) => s.id === id);
    return sucursal ? sucursal.nombrE_SUCURSAL : 'Cargando...'; // o ''
  }
}
