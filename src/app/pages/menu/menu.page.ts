import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TarjetasService } from 'src/app/services/tarjetas.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { TarjetaPage } from '../tarjeta/tarjeta.page';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})
export class MenuPage {
  menu = [
    {
      titulo: 'Gastos con Anticipos',
      descripcion:
        'Registra tus gastos respaldados por anticipos previamente asignados.',
      accion: 'Ver gastos',
      accionEjecutar: 'mostraListaGastos("A")',
      imagen: 'assets/menu/expense.png',
    },
    {
      titulo: 'Gastos sin Anticipo',
      descripcion: `Lleva el control de tus pagos realizados con tarjeta corporativa,
    efectivo o SINPE móvil, sin necesidad de un anticipo previo.`,
      accion: 'Ver gastos',
      accionEjecutar: 'mostraListaGastos("P")',
      imagen: 'assets/menu/atm-card.png',
    },
      {
    titulo: 'Liquidaciones',
    descripcion: 'Gestiona tus liquidaciones de manera eficiente.',
    accion: 'Ver liquidaciones',
    accionEjecutar:'liquidaciones()',
    imagen: 'assets/menu/bank.png'
  },
    {
      titulo: 'Estados de Cuenta',
      descripcion:
        'Consulta el estado de tus gastos, saldos disponibles y movimientos recientes.',
      accion: 'Ver estado de cuenta',
      imagen: 'assets/menu/financial-statement.png',
      accionEjecutar:'estadosDeCuenta()',
    },
  ];

  constructor(
    public tarjetasService: TarjetasService,
    public usuariosService: UsuariosService,
    public modalCtrl: ModalController,
    public router: Router,
    public route: ActivatedRoute,
    public servicioCompartidoService: ServicioCompartidoService,
    public alertasService: AlertasService
  ) {}

  ionViewWillEnter() {
    this.limpiarDatos();
    this.cargarTarjetas();
  }
  async cargarTarjetas() {
    await this.alertasService.presentaLoading('Cargando datos...');
    this.servicioCompartidoService.tarjetas =
      await this.tarjetasService.syncGetTarjetasByIdUsuarioToPromise(
        this.usuariosService.usuario.id
      );
    if (this.servicioCompartidoService.tarjetas.length > 0) {
      this.servicioCompartidoService.tarjeta =
        this.servicioCompartidoService.tarjetas[0];
      localStorage.setItem(
        'tarjetas',
        JSON.stringify(this.servicioCompartidoService.tarjetas)
      );
      localStorage.setItem(
        'tarjeta',
        JSON.stringify(this.servicioCompartidoService.tarjeta)
      );
    }
    await this.alertasService.loadingDissmiss();
    console.log(
      'tarjetas',
      this.servicioCompartidoService.tarjetas,
      'tarjeta',
      this.servicioCompartidoService.tarjeta
    );
  }

  ejecutarAccion(codigo: string) {
    // Match función y argumentos: ej. mostraListaGastos("A", 123)
    const regex = /^(\w+)\((.*)\)$/;
    const match = codigo.match(regex);

    if (!match) {
      console.warn('Formato no válido:', codigo);
      return;
    }

    const nombreFuncion = match[1]; // ej. mostraListaGastos
    const argsStr = match[2]; // ej. '"A", 123'

    // Intenta parsear los argumentos de forma segura
    let args: any[] = [];
    try {
      // Convertimos los argumentos en array real
      args = argsStr ? JSON.parse(`[${argsStr}]`) : [];
    } catch (e) {
      console.error('Error al parsear argumentos:', argsStr, e);
      return;
    }

    // Ejecuta la función si existe
    if (typeof this[nombreFuncion] === 'function') {
      this[nombreFuncion](...args);
    } else {
      console.warn('Función no encontrada:', nombreFuncion);
    }
  }
  async liquidaciones() {

    this.router.navigateByUrl('/inicio/liquidaciones');
    return;
  }
  async estadosDeCuenta(){
    this.router.navigateByUrl('/inicio/estados-de-cuenta/'
      +this.usuariosService.usuario.id);
    return;
  }
  limpiarDatos() {
    this.servicioCompartidoService.resetData();
  }

  mostraListaGastos(tipo) {
    this.router.navigateByUrl('/inicio/lista-gastos/' + tipo);
  }
    async perfilTarjeta(tarjeta) {
      const modal = await this.modalCtrl.create({
        component: TarjetaPage,
        cssClass: 'ui-modal',
        componentProps: {
          tarjeta,
        },
      });

      await modal.present();
      const { data } = await modal.onDidDismiss();
      if (data !== undefined) {
      }
    }
}
