import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-calculator-section',
  templateUrl: './calculator-section.component.html',
  styleUrls: ['./calculator-section.component.scss'],
})
export class CalculatorSectionComponent {
  @Output() numeroAgregado = new EventEmitter<string>();
  @Output() borrarPresionado = new EventEmitter<void>();
  @Output() calcularPresionado = new EventEmitter<void>();

  agregarNumero(numero: string) {
    this.numeroAgregado.emit(numero);
  }

  borrar() {
    this.borrarPresionado.emit();
  }

  calcular() {
    this.calcularPresionado.emit();
  }
}
