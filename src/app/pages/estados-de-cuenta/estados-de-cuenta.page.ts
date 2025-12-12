import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { EstadoCuentaService } from 'src/app/services/estado-cuenta.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { PdfService } from 'src/app/services/pdf.service';
import { SobrantesService } from 'src/app/services/sobrantes.service';
import { UsuariosService } from 'src/app/services/usuarios.service';

@Component({
  selector: 'app-estados-de-cuenta',
  templateUrl: './estados-de-cuenta.page.html',
  styleUrls: ['./estados-de-cuenta.page.scss'],
})
export class EstadosDeCuentaPage implements OnInit {
estados: any[] = [];

  constructor(
    public router: Router,
    public estadosDeCuentaService: EstadoCuentaService,
    public usuariosService: UsuariosService,
    public pdfService: PdfService,
    public alertasService: AlertasService,
    public anticiposService: AnticiposService,
    public sobrantesService: SobrantesService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public gastosConAnticipoService: GastosConAnticipoService
  ) { }

  ngOnInit() {
    this.cargarEstados();
  }
  async  cargarEstados(){
    this.estados = [];
        this.estados = await this.estadosDeCuentaService.syncGetUsuarioEstadosCuentaToPromise(
          this.usuariosService.usuario.id
        );
        console.log(this.estados,'estados');

  }
  regresar(){
    this.router.navigateByUrl('/inicio/menu', {
      replaceUrl: true
    });

  }
  async descargarEstadoDeCuenta(estado: any) {
    this.alertasService.presentaLoading('Generando estado de cuenta...');
    console.log(estado);
    const usuario = this.usuariosService.usuarios.find(
      u => u.id === estado.iD_USUARIO
    );
    if (estado.anticipo) {
      const vistaAnticipo =
        await this.anticiposService.syncGetVistaAnticipoLineas(
          usuario.usuario,
          estado.referencia
        );
        const lineaAnticipo =
        await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(
          vistaAnticipo[0].id
        );
        const gastos =
        await this.gastosConAnticipoService.getUsuarioGastosConAnticipoEstadoToPromise(
          vistaAnticipo[0].id,
          ''
        );
        const sobrantes =
        await this.sobrantesService.syncGetSobranteAnticipoUsuarioToPromise(
          estado.iD_USUARIO,
          vistaAnticipo[0].numerO_TRANSACCION
        );
      this.pdfService.generatePDF(estado, gastos);
      this.alertasService.loadingDissmiss();
    } else {
      const gastos =
        await this.gastosSinAnticipoService.syncGetGastosSinAnticipoToPromise2(
          estado.iD_USUARIO,
          'F',
          estado.fechA_INICIAL.split('T')[0],
          estado.fechA_FINAL.split('T')[0]
        );
      this.pdfService.generatePDF(estado, gastos);
      this.alertasService.loadingDissmiss();
    }
  }



}
