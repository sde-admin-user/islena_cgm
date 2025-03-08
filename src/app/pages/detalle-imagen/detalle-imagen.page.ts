import { Component, OnInit } from '@angular/core';
import { GestorImagenesService } from 'src/app/services/gestor-imagenes.service';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-detalle-imagen',
  templateUrl: './detalle-imagen.page.html',
  styleUrls: ['./detalle-imagen.page.scss'],
})
export class DetalleImagenPage implements OnInit {

  constructor(
 public gestorImagenesService:GestorImagenesService,
 public mdoalcTrl:ModalController   
  ) { }

  ngOnInit() {
  }
  borrarAdjunto() {
    if (this.gestorImagenesService.images.length > 0) {
      this.gestorImagenesService.deleteImage(this.gestorImagenesService.images[0])
    }
  }

  regresar(){
    this.mdoalcTrl.dismiss();
  }
}
