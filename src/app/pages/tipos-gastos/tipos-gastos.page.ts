import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { cuentasGastos } from 'src/app/models/cuentsaGastos';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-tipos-gastos',
  templateUrl: './tipos-gastos.page.html',
  styleUrls: ['./tipos-gastos.page.scss'],
})
export class TiposGastosPage {
  gastos: any[] = [];
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  constructor(
    public modalCtrl: ModalController,
    public tiposGastosService: TiposGastosService,
    public cuentasGastosService: CuentasGastosService
  ) {}

  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  retornarValor(tipoGasto: cuentasGastos) {
    this.tiposGastosService.tipo = tipoGasto;
    this.modalCtrl.dismiss();
  }
}
