import {  Injectable } from '@angular/core';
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
  id: number,
  imagen: string,
  tipo: string,
  descripcion: string,
  totalColones:number,
  totalDolares:number,
  gastos: any[] 
}
@Injectable({
  providedIn: 'root'
})
export class ControlGastosService {
  barChart: any;
  doughnutChart: any;
  lineChart: any;
 accionGasto:boolean = false;
  gastos: gastos[] = [];
  tiposGastos: TiposGastos[] = [];
anticipoLiquidado:boolean = false;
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
public alertasService:AlertasService,
public usuariosService:UsuariosService,
public tiposGastosService:TiposGastosService,
public anticiposService:AnticiposService,
public lineasAnticiposService:LineasAnticiposService,
public gastosConAnticipoService:GastosConAnticipoService,
public gastosSinAnticipoService:GastosSinAnticipoService,
public sobrantesService:SobrantesService,
public emailService:EmailService,
public pdfService:PdfService

  ) { }

 

 async  destruirDashboard(){
 
    if(this.barChart instanceof Chart)
    {
      this.barChart.destroy();
    }
     
    if(this.doughnutChart instanceof Chart)
    {
      this.doughnutChart.destroy();
    }
     
    
    if(this.lineChart instanceof Chart)
    {
      this.lineChart.destroy();
    }
   }

 async   cargarGRaficos(){
  await this.destruirDashboard();
   //await this.barChartMethod();
   await this.doughnutChartMethod();
   // await this.lineChartMethod();
     
  }

  
   async barChartMethod44() {
    let barCanvas: any = document.getElementById('barCanvas');
    console.log('barCanvas',barCanvas)
 if(barCanvas){
  this.barChart = new Chart(barCanvas, {
    type: 'bar',
    data: {
      labels: this.labels,
      datasets: [{
        label: '# de gastos',
        data: this.data,
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
          'rgba(255, 159, 64, 0.2)'
        ],
        borderColor: [
          'rgba(255,99,132,1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 1
      }]
    },
    options: {

    }
  });
 }
  }
  async barChartMethod() {
    let barCanvas: any = document.getElementById('barCanvas');
    console.log('barCanvas', barCanvas);
    if (barCanvas) {
      this.barChart = new Chart(barCanvas, {
        type: 'bar',
        data: {
          labels: this.labels,
          datasets: [{
            label: '# de gastos',
            data: this.data,
            backgroundColor: [
              'rgba(255, 99, 132, 0.2)',
              'rgba(54, 162, 235, 0.2)',
              'rgba(255, 206, 86, 0.2)',
              'rgba(75, 192, 192, 0.2)',
              'rgba(153, 102, 255, 0.2)',
              'rgba(255, 159, 64, 0.2)'
            ],
            borderColor: [
              'rgba(255,99,132,1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)',
              'rgba(255, 159, 64, 1)'
            ],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top'
            },
            tooltip: {
              enabled: true // Keep tooltips enabled if you need them
            }
          },
          scales: {
            x: {
              // x-axis configuration (if needed)
            },
            y: {
              beginAtZero: true,
              ticks: {
                display: false // Hide y-axis numbers
              }
            }
          }
        }
      });
    }
  }
  async doughnutChartMethod() {
    let doughnutCanvas: any = document.getElementById('doughnutCanvas');
  
    if (doughnutCanvas) {
      console.log('doughnutCanvas', doughnutCanvas);
  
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
          datasets: [{
            label: '# de gastos',
            data: data,
            backgroundColor: [
              'rgba(255, 159, 64, 0.2)',
              'rgba(255, 99, 132, 0.2)',
              'rgba(54, 162, 235, 0.2)',
              'rgba(255, 206, 86, 0.2)',
              'rgba(75, 192, 192, 0.2)'
            ],
            hoverBackgroundColor: [
              '#FFCE56',
              '#FF6384',
              '#36A2EB',
              '#FFCE56',
              '#FF6384'
            ]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, // Allow resizing
          plugins: {
            legend: {
              position: 'top'
            },
            tooltip: {
              callbacks: {
                label: function(tooltipItem) {
                  return tooltipItem.label + ': ' + tooltipItem.raw;
                }
              }
            }
          },
          layout: {
            padding: {
              top: 10,
              bottom: 10
            }
          }
        }
      });
  
      // Adjust canvas size
      doughnutCanvas.style.width = '300px'; // Set your desired width
      doughnutCanvas.style.height = '300px'; // Set your desired height
    }
  }
  
  async  doughnutChartMethod2() {
    let doughnutCanvas: any = document.getElementById('doughnutCanvas');
if(doughnutCanvas){
  console.log('doughnutCanvas',doughnutCanvas)
  this.doughnutChart = new Chart(doughnutCanvas, {
    type: 'doughnut',
    data: {
      labels: this.labels,
      datasets: [{
        label: '# de gastos',
        data: this.data,
        backgroundColor: [
          'rgba(255, 159, 64, 0.2)',
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)'
        ],
        hoverBackgroundColor: [
          '#FFCE56',
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#FF6384'
        ]
      }]
    }
  });
}
  }

  async lineChartMethod() {
    let lineCanvas: any = document.getElementById('lineCanvas');
    console.log('lineCanvas',lineCanvas)
  if(lineCanvas){
    this.lineChart = new Chart(lineCanvas, {
      type: 'line',
      data: {
        labels: this.labels,
        datasets: [
          {
            label: 'Gastos Mensuales',
            fill: false,
            backgroundColor: 'rgba(75,192,192,0.4)',
            borderColor: 'rgba(75,192,192,1)',
            borderCapStyle: 'butt',
            borderDash: [],
            borderDashOffset: 0.0,
            borderJoinStyle: 'miter',
            pointBorderColor: 'rgba(75,192,192,1)',
            pointBackgroundColor: '#fff',
            pointBorderWidth: 1,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: 'rgba(75,192,192,1)',
            pointHoverBorderColor: 'rgba(220,220,220,1)',
            pointHoverBorderWidth: 2,
            pointRadius: 1,
            pointHitRadius: 10,
            data: this.data,
            spanGaps: false,
          }
        ]
      }
    });
  }
  }

   // end dashboard
  async limpiarDatos() {
    this.labels = [];
    this.data = [];
    this.tiposGastosService.tiposGastos = [];
   this.gastos  = [];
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

  limpiarDatosAnticipo(){
    this.labels = [];
    this.data = [];
    this.tiposGastosService.tiposGastos = [];
   this.gastos  = [];
   this.gastoSinAnticipo = null;
   this.fecha = new Date();
   this.ano = this.fecha.getFullYear();
   this.mes = this.fecha.getMonth();
   this.fechaInicioMes = new Date(this.ano, this.mes, 1).toISOString();
   this.fechaFinMes = new Date(this.ano, this.mes + 1, 0).toISOString();
   this.totalColones = 0;
   this.totalDolares = 0;
  }

  async limpiarDatosIniciales(){
    await this.limpiarDatos();
    await this.destruirDashboard();
    await this.cargarGRaficos();
  }

  getMonday(d) {
    d = new Date(d);
    var day = d.getDay(),
        diff = d.getDate() - day + (day == 0 ? -6:1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  }
  
  obtenerFechaCorte() {
    let currentDate = this.fechaInicioS;
    let date = currentDate.getDay();
    let daysToSunday = 7 - date;
    return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + daysToSunday);
  }
 async syncTiposGastos() {
    this.tiposGastos = [];
    this.gastos = [];
    this.tiposGastosService.getTiposGastos().subscribe(
      resp => {
        console.log('Cargados los Tipos de Gastos')
        this.tiposGastosService.tiposGastos = resp.slice(0);
 
        this.tiposGastos = resp.slice(0);

        this.tiposGastosService.tiposGastos.forEach((tipo, indexT) => {
          let  index = this.tiposGastosService.tiposGastos.findIndex( e => e.id == tipo.id)
          let gasto = {
            id:tipo.id,
            imagen:tipo.imagen,
            tipo: tipo.tipo,
            descripcion: this.tiposGastosService.tiposGastos[index].descripcion,
            totalColones: 0,
            totalDolares:0,
            gastos: []
          }
          let i = this.gastos.findIndex(v => v.id == tipo.id);
          if (i < 0) {
            this.gastos.push(gasto)
          }

          if(indexT == this.tiposGastosService.tiposGastos.length -1){
       // sincronizar gastos
       console.log('gastos', this.gastos)
   
          }
        })

      }
    ), error => {
      this.usuariosService.presentAlert('Error Sincronizando', 'No se ha podido leer los tipos de gastos.!!!');
    }
  }
 async sincronizarGastos(){
  
  this.totalColones = 0;
  this.totalDolares = 0;
//  this.alertasService.presentaLoading('Cargando gastos..')

let gastosConAnticipo:GastoConAnticipo[] = [];
let gastosSinAnticipo:GastoSinAnticipo[] = [];

console.log('sincronizando')
    if(this.anticiposService.vistaAnticipo){
      gastosConAnticipo =  (await this.lineasAnticiposService.syncGetAnticipoLineaGastosToPromise(this.anticiposService.vistaAnticipo.iD_LINEA));
     if(gastosConAnticipo.length == 0){
      // this.labels = ['No hay gastos que mostrar!.'];
      // this.data = [0];
      await this.destruirDashboard();
      await this.cargarGRaficos();
     }

      console.log('sincronizando gc')
    for(let gc = 0; gastosConAnticipo.length > gc; gc++){ 

      let g = this.gastos.findIndex(ga => ga.tipo == gastosConAnticipo[gc].iD_TIPO_GASTO);
      console.log('index-g', g)
        if(g >=0){
          this.totalColones += gastosConAnticipo[gc].monto
          this.gastos[g].totalColones += gastosConAnticipo[gc].monto
          this.gastos[g].gastos.push(gastosConAnticipo[gc])
        }


      if(gastosConAnticipo.length -1 == gc){
        console.log('gastos completed', this.gastos)
        for (let i = 0; i < this.gastos.length; i++) {
       
         if (this.gastos[i].gastos.length > 0) {
             this.labels.push(this.gastos[i].descripcion)
           this.data.push(this.gastos[i].gastos.length)
         }
         if (i == this.gastos.length - 1) {
           console.log('labels', this.labels)
           console.log('data', this.data)
           await this.destruirDashboard();
           await this.cargarGRaficos();
         }     
       }
      }




    }



    }else if(this.gastoSinAnticipo){
      gastosSinAnticipo = await this.gastosSinAnticipoService.syncGetGastosSinAnticipoToPromise(this.usuariosService.usuario.usuario, 'I', this.fechaInicioMes, this.fechaFinMes)
    
    console.log('gastosSinAnticipo', gastosSinAnticipo)
      if(gastosSinAnticipo.length == 0){
        this.labels = ['No hay gastos que mostrar!.'];
        this.data = [0];
        await this.destruirDashboard();
        await this.cargarGRaficos();
       }
   
       for(let gsa = 0; gastosSinAnticipo.length > gsa; gsa++){ 

        let g = this.gastos.findIndex(ga => ga.tipo == gastosSinAnticipo[gsa].iD_TIPO_GASTO);
        console.log('index-g', g)
          if(g >=0){
            this.totalColones += gastosSinAnticipo[gsa].monto
            this.gastos[g].totalColones += gastosSinAnticipo[gsa].monto
            this.gastos[g].gastos.push(gastosSinAnticipo[gsa])
          }
  
  
        if(gastosSinAnticipo.length -1 == gsa){
          console.log('gastos completed', this.gastos)
          for (let i = 0; i < this.gastos.length; i++) {
           if (this.gastos[i].gastos.length > 0) {
             this.labels.push(this.gastos[i].descripcion)
             this.data.push(this.gastos[i].gastos.length)
           }
           if (i == this.gastos.length - 1) {
             console.log('labels', this.labels)
             console.log('data', this.data)
             await this.destruirDashboard();
             await this.cargarGRaficos();
           }     
         }
        }
  
  
  
  
      }
    }

 
    if( gastosSinAnticipo.length  == 0 || gastosSinAnticipo.length == 0){
      this.alertasService.loadingDissmiss();
    }
  
       
         
    
        
     

      if(this.anticiposService.vistaAnticipo){
  
      if(this.anticiposService.vistaAnticipo.estatus == 'R'){
        this.usuariosService.presentAlert('SD1 Móvil', 'La liquidación ha sido rechazada, confirma los gastos pendientes para continuar!.');
      }
        
      }
  }







}
