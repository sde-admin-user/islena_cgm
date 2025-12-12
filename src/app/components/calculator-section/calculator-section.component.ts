import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-calculator-section',
  templateUrl: './calculator-section.component.html',
  styleUrls: ['./calculator-section.component.scss'],
})
export class CalculatorSectionComponent {
  @Input() titulo = '';
  @Output() numeroAgregado = new EventEmitter<string>();
  @Output() borrarPresionado = new EventEmitter<void>();
  @Output() calcularPresionado = new EventEmitter<void>();

  agregarNumero(numero: string) {
    this.numeroAgregado.emit(numero);
    const event = new CustomEvent('numeroAgregado', {
      detail: {
        numero,
        campo: this.titulo
      }
    });
    document.dispatchEvent(event);
  }

  borrar() {
    this.borrarPresionado.emit();
    const event = new CustomEvent('borrarPresionado', {
      detail: {
        campo: this.titulo
      }
    });
    document.dispatchEvent(event);
  }

  calcular() {
    this.calcularPresionado.emit();
    const event = new CustomEvent('calcularPresionado', {
      detail: {
        campo: this.titulo
      }
    });
    document.dispatchEvent(event);
  }
}
