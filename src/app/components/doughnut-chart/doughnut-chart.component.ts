import { Component, Input, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import Chart from 'chart.js/auto';
//import { ExcelService } from 'src/app/services/excel.service';
/**
 * npm install chart.js
 */
@Component({
  selector: 'app-doughnut-chart',
  templateUrl: './doughnut-chart.component.html', // Make sure this points to your HTML file
  styleUrls: ['./doughnut-chart.component.scss'],
})
export class DoughnutChartComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef;
  @Input() title!: string;
  @Input() chartId!: string;
  @Input() labels: any[] = [];
  @Input() data: any[] = [];
  @Input() colors: any[] = [];
  salesData: any[] = [];
constructor(
 // public excelService:ExcelService
) {}
  get totalAmount(): number {
    return this.salesData.reduce((total, sale) => total + sale.amount, 0);
  }

  private chart: Chart | any = null;
  downloadData() {
   // this.excelService.exportToExcel(this.data, 'Reporte ' + this.title);
  }
  ngOnInit() {
this.salesData = [];
if(this.title == 'Ventas'){

  if(!this.data ) return
  this.data.forEach((dat: any) => {
    const existingEntry = this.salesData.find((entry: any) => entry.category === dat.coD_ZON);
    if (existingEntry) {
      existingEntry.amount += dat.moN_CIV;
    } else {
      this.salesData.push({ category: dat.coD_ZON, amount: dat.moN_CIV });
    }
  });
} else {

  if(!this.data ) return
  this.data.forEach((dat: any) => {
    const existingEntry = this.salesData.find((entry: any) => entry.category === dat.coD_ZON);
    if (existingEntry) {
      existingEntry.amount += dat.moN_EFE_LOCAL;
    } else {
      this.salesData.push({ category: dat.coD_ZON, amount: dat.moN_EFE_LOCAL });
    }
  });
}
    this.createChart();
  }

  ngOnDestroy() {
    this.destroyChart();
  }
  private createChart() {
    this.destroyChart(); // Ensure any existing chart is destroyed first

    const ctx = this.chartCanvas.nativeElement.getContext('2d');

    // Check if there is any data
    const hasData = Array.isArray(this.data) && this.data.length > 0 && this.data.some(val => val > 0);
    const chartLabels = hasData ? this.labels : ['N/A'];
    const chartData = hasData ? this.data : [1];
    const chartColors = hasData ? this.colors : ['#cccccc'];

    const chartBorderColors = hasData ?
     this.colors : ['#999999'];

    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: chartLabels,
        datasets: [{
          data: chartData,
          backgroundColor: chartColors,
          borderColor: chartBorderColors,
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: {
              padding: 20
            }
          },
          tooltip: {
            enabled: true,
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.formattedValue;
                return hasData ? `${label}: ${value}` : 'No se encontraron datos';
              }
            }
          }
        }
      }
    });
  }



  private destroyChart() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  updateChartData(newData: number[]) {
    if (this.chart) {
      this.chart.data.datasets[0].data = newData;
      this.chart.update();
    }
  }
}
