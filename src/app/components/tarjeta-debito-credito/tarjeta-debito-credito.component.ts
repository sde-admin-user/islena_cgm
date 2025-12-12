import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-tarjeta-debito-credito',
  templateUrl: './tarjeta-debito-credito.component.html',
  styleUrls: ['./tarjeta-debito-credito.component.scss'],
})
export class TarjetaDebitoCreditoComponent implements OnInit {
@Input() tarjeta = null;
  constructor() { }

  ngOnInit() {}
  getMarcaNombre(marca: string): string {
    const marcas: { [key: string]: string } = {
      V: 'Visa',
      M: 'MasterCard',
      A: 'American Express',
      D: 'Discover'
    };
    return marcas[marca] || 'Marca desconocida';
  }
  getMarcaClass(idMarcaTarjeta: string): string {
    switch (idMarcaTarjeta) {
      case 'V':
        return 'visa-card';
      case 'M':
        return 'mastercard-card';
      case 'A':
        return 'amex-card';
      case 'D':
        return 'discover-card';
      default:
        return 'default-card';
    }
  }

  getBrandLogoClass(idMarcaTarjeta: string): string {
    switch (idMarcaTarjeta) {
      case 'V':
        return 'visa-logo';
      case 'M':
        return 'mastercard-logo';
      case 'A':
        return 'amex-logo';
      case 'D':
        return 'discover-logo';
      default:
        return 'default-logo';
    }
  }
}
