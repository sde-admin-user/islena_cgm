import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { HorarioTarjetasService } from 'src/app/services/horario-tarjetas.service';
import { TiposDeGastosTarjetasService } from 'src/app/services/tipos-de-gastos-tarjetas.service';
import { TiposGastosService } from 'src/app/services/tipos-gastos.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-tarjeta',
  templateUrl: './tarjeta.page.html',
  styleUrls: ['./tarjeta.page.scss'],
})
export class TarjetaPage implements OnInit {
  @Input() tarjeta: any;
  horariosDisponibles = [];
  tiposDeGastos: any[] = [];
  gastos: any[] = [];
  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;

  constructor(
    public modalCtrl: ModalController,
    private horariosTarjetasService: HorarioTarjetasService,
    private tiposDeGastosTarjetasService: TiposDeGastosTarjetasService,
    private tiposDeGastosService: TiposGastosService
  ) {}

  async ngOnInit() {
    console.log('tarjeta', this.tarjeta);
    await this.cargarGastos(); // Ensure gastos is loaded before calling cargarTiposDeGastos
    await Promise.all([this.cargarHorarios(), this.cargarTiposDeGastos()]);
  }

  async cargarGastos() {
    try {
      this.gastos = await this.tiposDeGastosService.syncGetTiposGastosToPtomise();
    } catch (error) {
      console.error('Error loading gastos:', error);
    }
  }

  async cargarHorarios() {
    try {
      const horarios = await this.horariosTarjetasService.syncGetHorarioTarjetaToPromise(this.tarjeta.id);
      const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
console.log('horarios', horarios);
      this.horariosDisponibles = horarios
        .map(h => ({
          estado: h.estado,
          dia: diasSemana[h.dia],
          horaInicio: this.convertirHora(h.horA_INICIO),
          horaFin: this.convertirHora(h.horA_FIN),
        }));
        console.log('horariosDisponibles', this.horariosDisponibles);
    } catch (error) {
      console.error('Error loading horarios:', error);
    }
  }

  convertirHora(hora: number): string {
    const ampm = hora >= 12 ? 'PM' : 'AM';
    const hora12 = hora % 12 || 12;
    return `${hora12}:00 ${ampm}`;
  }

  async cargarTiposDeGastos() {
    try {
      const tiposDeGastos = await this.tiposDeGastosTarjetasService.syncGetTiposDeGastosTarjetaToPromise(this.tarjeta.id);

      this.tiposDeGastos = tiposDeGastos
        .map(tipo => this.gastos.find(g => g.id === tipo.iD_TIPO_GASTO))
        .filter(Boolean); // Remove undefined values if no matching gasto was found
    } catch (error) {
      console.error('Error loading tiposDeGastos:', error);
    }
  }

  regresar() {
    this.modalCtrl.dismiss();
  }
}
