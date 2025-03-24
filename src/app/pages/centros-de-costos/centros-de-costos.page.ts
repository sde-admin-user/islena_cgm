import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-centros-de-costos',
  templateUrl: './centros-de-costos.page.html',
  styleUrls: ['./centros-de-costos.page.scss'],
})
export class CentrosDeCostosPage implements OnInit {
  @Input() centrosDeCostos: any[] = [];
  constructor(public modalCtrl: ModalController) {}

  ngOnInit() {}
  retornar(centro) {
    this.modalCtrl.dismiss(centro);
  }
}
