import { Component, HostListener, OnInit, OnDestroy, Input } from '@angular/core';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.component.html',
  styleUrls: ['./line-chart.component.scss'],
})
export class LineChartComponent implements OnInit, OnDestroy {
  @Input() year = new Date().getFullYear();
  @Input() title = '';
  @Input() labels: any[] = [];
  @Input() data: any[] = [];
  @Input() showYear: boolean = false;
  lineChart: Chart | undefined;
  isSmallScreen: boolean | any;

  constructor() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
    if (this.lineChart) {
      this.updateChart();
    }
  }

  checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 768;
  }

  ngOnInit() {
    this.createChart();
  }

  ngOnDestroy() {
    if (this.lineChart) {
      this.lineChart.destroy();
      this.lineChart = undefined;
    }
  }

  createChart() {
    const chartElement: HTMLCanvasElement[] = Array.from(document.getElementsByClassName('line')) as HTMLCanvasElement[];

    if (this.lineChart) {
      this.lineChart.destroy();
    }

    this.lineChart = new Chart(chartElement[0], {
      type: 'line',
      data: {
        labels: this.isSmallScreen ?  this.labels : this.labels,
        datasets: [
          {
            label: this.isSmallScreen ? '' : `# of ${this.title}`,
            data: this.data,
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            display: !this.isSmallScreen,
          },
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value, index, ticks) {
                return value.toLocaleString();
              }
            }
          },
        },
        plugins: {
          tooltip: {
            mode: 'nearest',
            intersect: false
          }
        },
        hover: {
          mode: 'nearest',
          intersect: false
        },
        elements: {
          point: {
            radius: this.isSmallScreen ? 10 : 4,  // Larger on mobile, original on desktop
            hoverRadius: this.isSmallScreen ? 15 : 6,
            hitRadius: this.isSmallScreen ? 20 : 10
          }
        }
      },
    });
   }
  updateChart() {
    if (this.lineChart) {
      this.lineChart.resize();
    }
  }
}
