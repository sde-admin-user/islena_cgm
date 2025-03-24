import { Pipe, PipeTransform } from '@angular/core';
import { SucursalesService } from '../services/sucursales.service';

@Pipe({
  name: 'sucursales',
})
export class SucursalesPipe implements PipeTransform {
  constructor(public sucursalesService: SucursalesService) {}
  transform(id: number) {
    const sucursal = this.sucursalesService.sucursales.find((s) => s.id === id);
    return sucursal.nombrE_SUCURSAL;
  }
}
