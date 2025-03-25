import { Injectable } from '@angular/core';
import { GastoConAnticipo } from '../models/gastoConAnticipo';
import { GastoSinAnticipo } from '../models/gastoSinAnticipo';
import { GastosConAnticipoService } from './gastos-con-anticipo.service';
import { GastosSinAnticipoService } from './gastos-sin-anticipo.service';
import { SobrantesService } from './sobrantes.service';
import { AnticiposService } from './anticipos.service';
import { TiposGastosService } from './tipos-gastos.service';
import { EmailService } from './email.service';
import { UsuariosService } from './usuarios.service';
import { LineasAnticiposService } from './lineas-anticipos.service';
import { PdfService } from './pdf.service';
import { AlertasService } from './alertas.service';
import { TiposGastos } from '../models/tiposGastos';
import Chart from 'chart.js/auto';
import { environment } from 'src/environments/environment';
interface gastos {
  id: number;
  imagen: string;
  tipo: string;
  descripcion: string;
  totalColones: number;
  totalDolares: number;
  gastos: any[];
}
@Injectable({
  providedIn: 'root',
})
export class ControlGastosService {
  barChart: any;
  doughnutChart: any;
  lineChart: any;
  accionGasto: boolean = false;
  gastos: any[] = [];
  tiposGastos: TiposGastos[] = [];
  anticipoLiquidado: boolean = false;
  fecha: Date = new Date();
  ano = this.fecha.getFullYear();
  mes = this.fecha.getMonth();
  fechaInicioS = this.getMonday(this.fecha);
  fechaFinS = this.obtenerFechaCorte();
  fechaInicioSemana = this.getMonday(this.fecha).toISOString();
  fechaFinSemana = this.obtenerFechaCorte().toISOString();
  fechaInicioMes = new Date(this.ano, this.mes, 1).toISOString();
  fechaFinMes = new Date(this.ano, this.mes + 1, 0).toISOString();
  gastoSinAnticipo: boolean = false;
  totalColones: number = 0;
  totalDolares: number = 0;
  labels = [];
  data = [];
  constructor(
    public alertasService: AlertasService,
    public usuariosService: UsuariosService,
    public tiposGastosService: TiposGastosService,
    public anticiposService: AnticiposService,
    public lineasAnticiposService: LineasAnticiposService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public sobrantesService: SobrantesService,
    public emailService: EmailService,
    public pdfService: PdfService
  ) {}

  async destruirDashboard() {
    if (this.barChart instanceof Chart) {
      this.barChart.destroy();
    }

    if (this.doughnutChart instanceof Chart) {
      this.doughnutChart.destroy();
    }

    if (this.lineChart instanceof Chart) {
      this.lineChart.destroy();
    }
  }

  async cargarGRaficos() {
    await this.destruirDashboard();
    await this.doughnutChartMethod();
  }

  async barChartMethod() {
    let barCanvas: any = document.getElementById('barCanvas');
    if (!barCanvas) return console.warn('barCanvas no encontrado.');

    const context = barCanvas.getContext('2d');

    // Destruir gráfico anterior si existe
    if (this.barChart) {
      this.barChart.destroy();
    }

    // Función para generar colores aleatorios
    const generateRandomColor = () => {
      const r = Math.floor(Math.random() * 255);
      const g = Math.floor(Math.random() * 255);
      const b = Math.floor(Math.random() * 255);
      return `rgba(${r}, ${g}, ${b}, 0.6)`; // Color con transparencia
    };

    // Crear un color aleatorio por cada barra
    const backgroundColors = this.data.map(() => generateRandomColor());
    const borderColors = backgroundColors.map((color) =>
      color.replace('0.6', '1')
    ); // Bordes más sólidos

    this.barChart = new Chart(context, {
      type: 'bar',
      data: {
        labels: this.labels,
        datasets: [
          {
            label: '# de gastos',
            data: this.data,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          tooltip: {
            enabled: true,
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
          },
          y: {
            beginAtZero: true,
            ticks: {
              display: true,
            },
          },
        },
      },
    });

    console.log(
      'Gráfico de barras generado correctamente con colores aleatorios.'
    );
  }

  async doughnutChartMethod() {
    const doughnutCanvas: any = document.getElementById('doughnutCanvas');

    if (doughnutCanvas) {
      console.log('doughnutCanvas', doughnutCanvas);

      // **DESTRUIR GRÁFICO ANTERIOR SI EXISTE**
      if (this.doughnutChart) {
        this.doughnutChart.destroy();
      }

      // Default values
      const defaultLabels = ['No hay gastos que mostrar!'];
      const defaultData = [1];

      // Use default values if data is empty
      const labels = this.labels.length > 0 ? this.labels : defaultLabels;
      const data = this.data.length > 0 ? this.data : defaultData;

      this.doughnutChart = new Chart(doughnutCanvas, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [
            {
              label: '# de gastos',
              data: data,
              backgroundColor: [
                'rgba(255, 159, 64, 0.2)',
                'rgba(255, 99, 132, 0.2)',
                'rgba(54, 162, 235, 0.2)',
                'rgba(255, 206, 86, 0.2)',
                'rgba(75, 192, 192, 0.2)',
              ],
              hoverBackgroundColor: [
                '#FFCE56',
                '#FF6384',
                '#36A2EB',
                '#FFCE56',
                '#FF6384',
              ],
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, // Allow resizing
          plugins: {
            legend: {
              position: 'top',
            },
            tooltip: {
              callbacks: {
                label: function (tooltipItem) {
                  return tooltipItem.label + ': ' + tooltipItem.raw;
                },
              },
            },
          },
          layout: {
            padding: {
              top: 10,
              bottom: 10,
            },
          },
        },
      });

      // Adjust canvas size
      doughnutCanvas.style.width = '100%'; // Set your desired width
      doughnutCanvas.style.height = '300px'; // Set your desired height
    }
  }

  // end dashboard
  async limpiarDatos() {
    this.labels = [];
    this.data = [];
    this.tiposGastosService.tiposGastos = [];
    this.gastos = [];
    this.anticiposService.anticipos = [];
    this.anticiposService.vistaAnticipos = [];
    this.anticiposService.vistaAnticipo = null;
    this.anticiposService.anticipo = null;
    this.gastoSinAnticipo = null;
    this.fecha = new Date();
    this.ano = this.fecha.getFullYear();
    this.mes = this.fecha.getMonth();
    this.fechaInicioMes = new Date(this.ano, this.mes, 1).toISOString();
    this.fechaFinMes = new Date(this.ano, this.mes + 1, 0).toISOString();
    this.totalColones = 0;
    this.totalDolares = 0;
  }

  limpiarDatosAnticipo() {
    this.labels = [];
    this.data = [];
    this.tiposGastosService.tiposGastos = [];
    this.gastos = [];
    this.gastoSinAnticipo = null;
    this.fecha = new Date();
    this.ano = this.fecha.getFullYear();
    this.mes = this.fecha.getMonth();
    this.fechaInicioMes = new Date(this.ano, this.mes, 1).toISOString();
    this.fechaFinMes = new Date(this.ano, this.mes + 1, 0).toISOString();
    this.totalColones = 0;
    this.totalDolares = 0;
  }

  async limpiarDatosIniciales() {
    await this.limpiarDatos();
    await this.destruirDashboard();
    await this.cargarGRaficos();
  }

  getMonday(d) {
    d = new Date(d);
    var day = d.getDay(),
      diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  }

  obtenerFechaCorte() {
    const currentDate = this.fechaInicioS;
    const date = currentDate.getDay();
    const daysToSunday = 7 - date;
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + daysToSunday
    );
  }
  async syncTiposGastos() {
    this.tiposGastos = [];
    this.gastos = [];

    this.tiposGastosService.getTiposGastos().subscribe(
      (resp) => {
        this.tiposGastosService.tiposGastos = resp;
        this.tiposGastos = resp;

        this.tiposGastos.forEach((tipo) => {
          const gasto = {
            id: tipo.id,
            imagen: tipo.imagen,
            tipo: tipo.tipo,
            descripcion: tipo.descripcion,
            totalColones: 0,
            totalDolares: 0,
            gastos: [],
          };

          if (!this.gastos.find((g) => g.id === tipo.id)) {
            this.gastos.push(gasto);
          }
        });
      },
      (error) => {}
    );
  }

  async sincronizarGastos() {
    this.totalColones = 0;
    this.totalDolares = 0;
    let gastosConAnticipo: GastoConAnticipo[] = [];
    let gastosSinAnticipo: GastoSinAnticipo[] = [];
    let actualizarGraficos = false; // Bandera para evitar múltiples llamadas
    this.labels = [];
    this.data = [];

    if (this.anticiposService.vistaAnticipo) {
      gastosConAnticipo =
        await this.lineasAnticiposService.syncGetAnticipoLineaGastosToPromise(
          this.anticiposService.vistaAnticipo.iD_LINEA
        );

      if (gastosConAnticipo.length === 0) {
        actualizarGraficos = true; // Activar bandera
      } else {
        for (let gc = 0; gc < gastosConAnticipo.length; gc++) {
          const g = this.gastos.findIndex(
            (ga) => ga.id === gastosConAnticipo[gc].iD_CUENTA_GASTO
          );

          if (g >= 0) {
            this.totalColones += gastosConAnticipo[gc].monto;
            this.gastos[g].totalColones += gastosConAnticipo[gc].monto;
            this.gastos[g].gastos.push(gastosConAnticipo[gc]);
          }
        }
      }
    } else if (this.gastoSinAnticipo) {
      gastosSinAnticipo =
        await this.gastosSinAnticipoService.syncGetGastosSinAnticipoToPromise(
          this.usuariosService.usuario.id,
          'I',
          this.fechaInicioMes,
          this.fechaFinMes
        );

        this.gastosSinAnticipoService.gastos = gastosSinAnticipo;
      if (gastosSinAnticipo.length === 0) {
        actualizarGraficos = true; // Activar bandera
      } else {
        for (let gsa = 0; gsa < gastosSinAnticipo.length; gsa++) {
          const g = this.gastos.findIndex(
            (ga) => ga.tipo === gastosSinAnticipo[gsa].iD_CUENTA_GASTO
          );

          if (g >= 0) {
            this.totalColones += gastosSinAnticipo[gsa].monto;
            this.gastos[g].totalColones += gastosSinAnticipo[gsa].monto;
            this.gastos[g].gastos.push(gastosSinAnticipo[gsa]);
          }
        }
      }
    }

    // Agregar datos de los gastos a los gráficos
    for (let i = 0; i < this.gastos.length; i++) {
      if (this.gastos[i].gastos.length > 0) {
        this.labels.push(this.gastos[i].descripcion);
        this.data.push(this.gastos[i].gastos.length);
        actualizarGraficos = true; // Activar bandera
      }
    }

    // Solo actualizar gráficos si es necesario
    if (actualizarGraficos) {
      await this.destruirDashboard();
      await this.cargarGRaficos();
    }

    if (gastosConAnticipo.length === 0 && gastosSinAnticipo.length === 0) {
      this.alertasService.loadingDissmiss();
    }

    if (
      this.anticiposService.vistaAnticipo &&
      this.anticiposService.vistaAnticipo.estado === 'R'
    ) {
      this.usuariosService.presentAlert(
        'SD1 Móvil',
        'La liquidación ha sido rechazada, confirma los gastos pendientes para continuar!.'
      );
    }
  }
}
