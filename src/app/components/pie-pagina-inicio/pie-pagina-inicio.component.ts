import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfiguracionesServiceService } from 'src/app/services/configuraciones-service.service';

@Component({
  selector: 'app-pie-pagina-inicio',
  templateUrl: './pie-pagina-inicio.component.html',
  styleUrls: ['./pie-pagina-inicio.component.scss'],
})
export class PiePaginaInicioComponent implements OnInit {
  constructor(
public configuracionesService:ConfiguracionesServiceService,
public router:Router
    
  ) { }

  ngOnInit() {
    console.log('Current URL', this.router.url); 
  }
  menuAction(url, value) {
    this.router.navigateByUrl(url, { replaceUrl: true })
    console.log('url', url)
 
    setTimeout(() => {
      this.configuracionesService.segment = value;
    }, 500); // Wait for 0.5 seconds before navigating
  }
  segmentChanged(ev: any) {
     
    this.router.navigateByUrl(ev.detail.value, { replaceUrl: true })
  }
  
  getActiveSegment(): string {
    if (this.router.url == '/inicio/mis-gastos') {
      return 'gastos';
    } else if (this.router.url == '/inicio/historial') {
      return 'historial';
    } else {
      return ''; // default or whatever you want it to be
    }
  }
}
