import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AdjuntosProcesosService } from 'src/app/services/adjuntos-procesos.service';
import { AlertasService } from 'src/app/services/alertas.service';
import { AnticiposService } from 'src/app/services/anticipos.service';
import { CuentasGastosService } from 'src/app/services/cuentas-gastos.service';
import { GastosConAnticipoService } from 'src/app/services/gastos-con-anticipo.service';
import { GastosSinAnticipoService } from 'src/app/services/gastos-sin-anticipo.service';
import { LineasAnticiposService } from 'src/app/services/lineas-anticipos.service';
import { PdfService } from 'src/app/services/pdf.service';
import { PeriodosLiquidacionesService } from 'src/app/services/periodos-liquidaciones.service';
import { ServicioCompartidoService } from 'src/app/services/servicio-compartido.service';
import { UsuariosPeriodosLiquidacionesService } from 'src/app/services/usuarios-periodos-liquidaciones.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-liquidacion',
  templateUrl: './liquidacion.page.html',
  styleUrls: ['./liquidacion.page.scss'],
})
export class LiquidacionPage implements OnInit {
  @ViewChild('segmentContainer', { static: true })
  segmentContainer!: ElementRef;

  showLeftArrow = false;
  showRightArrow = true; // Start as visible

  companyDomainApi = environment.companyDomainApi;
  rutaImagesTiposGastos = environment.rutaImagesTiposGastos;
  id = null;
  tipo = null;

  gastos: any[] = [];
  formattedDate = null;
  title: any = 'Resumen Gastos';
  labels: any[] = [];
  data: any[] = [];
  cargaFinalizada = false;
  colors = [];
  total = 0;
  diasArray: any[] = [];
  tipoOrden: 'dia' | 'semana' = 'semana'; // o 'semana' según cómo estés llamando a tu función
  tab = 'resumen';
  //
  anticipo = null;
  lineaAnticipo = null;
  periodo = null;
  lineaPeriodo = null;

  gastosPendientes: any[] = [];
  gastosRechazados: any[] = [];
  gastosEnAprobacion: any[] = [];
  gastosAprobados: any[] = [];
  listaGastos: any[] = [];

  liquidacion = {
    detalle: null,
    fechaInicio: null,
    fechaFin: null,
    sucursal: null,
    moneda: null,
    // antipos
    dispensado: 0,
    consumido: 0,
    restante: 0,
    sobrante: 0,
    excedente: 0,
    faltante: 0,
    // sin anticipos
    totalTarjeta: 0,
    totalEfectivo: 0,
    totalSinpe: 0,
    estado: null,
    total: 0,
  };
  adjuntos: any[]=[];
  private scrollCheckTimeout: any;

  constructor(
    public router: Router,
    public route: ActivatedRoute,
    public servicioCompartidoService: ServicioCompartidoService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public usuariosService: UsuariosService,
    public cuentasGastosService: CuentasGastosService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public anticiposService: AnticiposService,
    public lineasAnticiposService: LineasAnticiposService,
    public alertasService: AlertasService,
    public alertController: AlertController,
    public periodosService: PeriodosLiquidacionesService,
    public lineaPeriodosService: UsuariosPeriodosLiquidacionesService,
    public pdfService: PdfService,
    public adjuntosProcesosService: AdjuntosProcesosService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngAfterViewChecked() {
    this.checkSegmentScrollDebounced();
  }

  checkSegmentScrollDebounced() {
    clearTimeout(this.scrollCheckTimeout);
    this.scrollCheckTimeout = setTimeout(() => {
      this.checkSegmentScroll();
    }, 100);
  }
  async cargarAdjuntos() {
    this.adjuntos =  [];
for(let g = 0; g < this.gastos.length; g++){
      let adjuntos =
      await this.adjuntosProcesosService.syncGetAdjuntosByIdProcesoToPromise(
        this.gastos[g].id,
        'GAL'
      );
const supportedFiles = adjuntos.filter(a =>
  a.nombrE_ADJUNTO.includes('.pdf') ||
  a.nombrE_ADJUNTO.includes('.jpg') ||
  a.nombrE_ADJUNTO.includes('.jpeg') ||
  a.nombrE_ADJUNTO.includes('.png') ||
  a.nombrE_ADJUNTO.includes('.gif') ||
  a.nombrE_ADJUNTO.includes('.bmp') ||
  a.nombrE_ADJUNTO.includes('.webp') ||
  a.nombrE_ADJUNTO.includes('.tiff')
);

if (supportedFiles.length > 0) {
  this.adjuntos = this.adjuntos.concat(supportedFiles);
}

}
console.log('adjuntos', this.adjuntos);
  }

    //  viewFile(fileName: string,documentName ): void {
    //     const rawUrl = environment.companyDomainApi + '/ver/archivo/' + 'CGW/Adjuntos/' + fileName;
    //     console.log("File URL:", rawUrl);

    //     const fileExtension = fileName.split('.').pop()?.toLowerCase();
    //     if (!fileExtension) {
    //       this.fileType = 'unsupported';
    //       this.showUnsupportedModal();
    //       return;
    //     }

    //     const imageFormats = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    //     const pdfFormats = ['pdf'];
    //     const textFormats = ['txt', 'xml', 'json', 'csv'];

    //     if (imageFormats.includes(fileExtension)) {
    //       this.fileType = 'image';
    //       this.fileUrl = rawUrl;
    //       this.showImageModal(documentName);
    //     } else if (pdfFormats.includes(fileExtension)) {
    //       this.fileType = 'pdf';
    //       this.fileUrl = rawUrl;
    //       this.showPdfModal(documentName);
    //     } else if (textFormats.includes(fileExtension)) {
    //       this.fileType = 'text';
    //       this.fetchTextFile(rawUrl,documentName);
    //     } else {
    //       this.fileType = 'unsupported';
    //       this.showUnsupportedModal();
    //     }
    //   }

  checkSegmentScroll() {
    const el = this.segmentContainer?.nativeElement;
    if (!el) { return; };

    const scrollLeft = el.scrollLeft;
    const clientWidth = el.clientWidth;
    const scrollWidth = el.scrollWidth;

    this.showLeftArrow = scrollLeft > 5;

    const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 5;
    this.showRightArrow = !isAtEnd;
  }

  scrollSegment(direction: 'left' | 'right') {
    const el = this.segmentContainer?.nativeElement;
    if (!el) { return; };

    const amount = 100;
    el.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });

    setTimeout(() => this.checkSegmentScroll(), 300);
  }
  regresar() {
    this.router.navigateByUrl('/inicio/liquidaciones', { replaceUrl: true });
  }
  imagenT(gastos: any) {
    const i = this.cuentasGastosService.cuentasGastos.findIndex(
      (e) => e.cuentA_ID === gastos.iD_CUENTA_GASTO
    );
    if (i >= 0) {
      return this.cuentasGastosService.cuentasGastos[i].imagen;
    }
  }

  async cargarAnticipos() {
    try {
      this.anticipo = null;
      const anticipo = await this.anticiposService.syncGetAnticipoToPromise(
        this.id
      );
      if (anticipo.length > 0) {
        this.anticipo = anticipo[0];
      }
      const lineaAnticipo =
        await this.lineasAnticiposService.syncGetLineaAnticipoToPromise(
          this.id,
          this.usuariosService.usuario.usuario
        );
      if (lineaAnticipo.length > 0) {
        this.lineaAnticipo = lineaAnticipo[0];
      }
      console.log('anticipo', this.anticipo);
      console.log('lineaAnticipo', this.lineaAnticipo);

      this.liquidacion = {
        detalle: this.anticipo.detalle,
        fechaInicio: this.anticipo.fechA_INICIAL,
        fechaFin: this.anticipo.fechA_FINAL,
        sucursal: this.anticipo.iD_SUCURSAL,
        moneda: this.anticipo.moneda,
        // antipos
        dispensado: this.lineaAnticipo.monto,
        consumido: this.lineaAnticipo.utilizado,
        restante: this.lineaAnticipo.restante,
        sobrante: this.lineaAnticipo.sobrante || this.lineaAnticipo.restante,
        excedente: this.lineaAnticipo.excedente,
        faltante: this.lineaAnticipo.faltante,
        // sin anticipos
        totalTarjeta: 0,
        totalEfectivo: 0,
        totalSinpe: 0,
        estado: this.lineaAnticipo.estado,
        total: this.lineaAnticipo.utilizado,
      };

      //     this.lineaAnticipo = lineaAnticipo[0];
      //     console.log('lineaAnticipo',this.lineaAnticipo);
      //   const anticipo =    await this.anticiposService.syncGetUsuarioAnticipoBYId(
      //       this.lineaAnticipo.id);
      //       this.anticipo = anticipo[0];
      //  console.log('anticipo', this.anticipo,'lineaAnticipo',this.lineaAnticipo);
    } catch (error) {
      console.error('Error al cargar anticipos:', error);
    }
  }
  cambiarTipo() {
    if (this.tipoOrden === 'dia') {
      this.tipoOrden = 'semana';
    } else {
      this.tipoOrden = 'dia';
    }
    this.cargarDatos();
  }
  // Método para ser llamado desde el HTML
  generarDias(fechaInicioStr: string, fechaFinStr: string): void {
    if (fechaInicioStr && fechaFinStr) {
      const fechaInicio = new Date(fechaInicioStr);
      const fechaFin = new Date(fechaFinStr);
      this.diasArray = this.generarRangoDias(fechaInicio, fechaFin);
    }
  }
  segmentChange($event) {
    switch (this.tab) {
      case 'pendientes':
        this.listaGastos = this.gastosPendientes;
        this.cargarGraficos();
        break;
      case 'rechazados':
        this.listaGastos = this.gastosRechazados;
        this.cargarGraficos();
        break;
      case 'en-aprobacion':
        this.listaGastos = this.gastosEnAprobacion;
        this.cargarGraficos();
        break;
      case 'aprobados':
        this.listaGastos = this.gastosAprobados;
        this.cargarGraficos();
        break;
      default:
        this.listaGastos = this.gastos;
        this.cargarGraficos();
        break;
    }
  }
  async cargarDatos() {
    this.cargaFinalizada = false;
    this.route.params.subscribe(async (params: Params) => {
      this.id = params.id;
      this.tipo = params.tipo;

      if (this.tipo === 'GA') {
        await this.cargarAnticipos();
       await  this.cargarGastosAnticipos();
      } else {
       await this.cargarPeriodos();

      }

      // Ejemplo: generar días para el mes actual
      const hoy = new Date();
      const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);

      this.diasArray = this.generarRangoDias(inicioMes, finMes, this.tipoOrden);

      // // Ejemplo: añadir algo de información a algunos días
      // this.diasArray[0].data = { evento: 'Inicio de mes' };
      // this.diasArray[14].data = { evento: 'Reunión importante' };
      await this.cargarAdjuntos();
      console.log('id', this.id);
      console.log('tipo', this.tipo);
    });
  }
 async cargarPeriodos(){
  try {
    this.periodo = null;
    const periodo = await this.periodosService.syncGetPeriodoLiquidacionesByIdToPromise(
      this.id
    );
    console.log('periodo',periodo);
    if (periodo.length > 0) {
      this.periodo = periodo[0];
      this.servicioCompartidoService.periodoActual =  this.periodo;
    }
    const lineaPeriodo  =
      await this.lineaPeriodosService.syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
        this.id//,
       // this.usuariosService.usuario.usuario
      );
      console.log('lineaPeriodo',lineaPeriodo);
    if (lineaPeriodo.length > 0) {
      this.lineaPeriodo = lineaPeriodo[0];
    }
    console.log('periodo', this.periodo);
    console.log('lineaPeriodo', this.lineaPeriodo);

    this.liquidacion = {
      detalle: this.periodo.detalle,
      fechaInicio: this.periodo.fechA_INICIAL,
      fechaFin: this.periodo.fechA_FINAL,
      sucursal: this.periodo.iD_SUCURSAL,
      moneda: this.periodo.moneda,
      // antipos
      dispensado:0,
      consumido: 0,
      restante: 0,
      sobrante:0,
      excedente:0,
      faltante: 0,
      // sin anticipos
      totalTarjeta: 0,
      totalEfectivo: 0,
      totalSinpe: 0,
      estado: this.periodo.estado === 'P' ? 'RA' : this.periodo.estado,
      total: 0,
    };

    //     this.lineaAnticipo = lineaAnticipo[0];
    //     console.log('lineaAnticipo',this.lineaAnticipo);
    //   const anticipo =    await this.anticiposService.syncGetUsuarioAnticipoBYId(
    //       this.lineaAnticipo.id);
    //       this.anticipo = anticipo[0];
    //  console.log('anticipo', this.anticipo,'lineaAnticipo',this.lineaAnticipo);

    await  this.cargarGastosSinAnticipo();
  } catch (error) {
    console.error('Error al cargar anticipos:', error);
  }
  }
  generarRangoDias(
    fechaInicio: Date,
    fechaFin: Date,
    ordenar: 'semana' | 'dia' = 'dia'
  ): any[] {
    const nombresDias = [
      'Domingo',
      'Lunes',
      'Martes',
      'Miércoles',
      'Jueves',
      'Viernes',
      'Sábado',
    ];

    const diasArray: any[] = [];

    const fechaActual = new Date(fechaInicio);

    while (fechaActual <= fechaFin) {
      const objDia = {
        fecha: new Date(fechaActual),
        dia: nombresDias[fechaActual.getDay()],
        data: {},
      };
      diasArray.push(objDia);
      fechaActual.setDate(fechaActual.getDate() + 1);
    }

    if (ordenar === 'dia') {
      return diasArray;
    }

    // Agrupación por semana: desde Domingo a Sábado
    const semanas: any[] = [];
    let semanaActual: any[] = [];

    for (const dia of diasArray) {
      const nombreDia = dia.dia;

      if (semanaActual.length === 0 && nombreDia !== 'Domingo') {
        // Rellenar con días vacíos hasta llegar a Domingo si no comienza en Domingo
        const diaSemana = dia.fecha.getDay(); // 0 (Domingo) - 6 (Sábado)
        for (let i = 0; i < diaSemana; i++) {
          semanaActual.push(null);
        }
      }

      semanaActual.push(dia);

      if (semanaActual.length === 7) {
        semanas.push(semanaActual);
        semanaActual = [];
      }
    }

    // Agregar la última semana si tiene días y no fue agregada
    if (semanaActual.length > 0) {
      while (semanaActual.length < 7) {
        semanaActual.push(null);
      }
      semanas.push(semanaActual);
    }

    return semanas;
  }

  cargarGraficos() {
    this.cargaFinalizada = false;

    // Reset with delay to allow the UI to register the change
    setTimeout(() => {
      this.labels = [];
      this.data = [];
      this.colors = [];
      this.total = 0;

      const labelMap = new Map(); // To store label counts
      for (const gasto of this.listaGastos) {
        const tipoGasto = this.cuentasGastosService.cuentasGastos.find(
          (cg) => cg.gasto === gasto.iD_CUENTA_GASTO
        );
        this.total += gasto.monto;

        if (tipoGasto) {
          const label = tipoGasto.nombrE_GASTO;

          labelMap.set(label, (labelMap.get(label) || 0) + 1);
        }
      }

      for (const [label, count] of labelMap.entries()) {
        this.labels.push(label);
        this.data.push(count);
        this.colors.push(this.servicioCompartidoService.getRandomColor());
      }

      console.log('completed');
      this.listaGastos.forEach((item) => (item.seleccionado = true));
      this.cargaFinalizada = true;
    }, 0); // 0ms still defers to next tick
  }

  generarPdf(){
    const funcionario = {
  nombre: this.usuariosService.usuario.nombre + ' ' + this.usuariosService.usuario.apellido,
  identificacion:  this.usuariosService.usuario.usuario,
//puesto: 'Ejecutivo de ventas',
// departamento: 'HORECA',
// ruta: '19',
  motivo: 'VIATICOS',
  fechaSalida: this.liquidacion.fechaInicio.split('T')[0],
  fechaLlegada: this.liquidacion.fechaFin.split('T')[0],
// localidad: 'MONTEVERDE-PUNTARENAS',
  //tarjeta: '4951'
};
console.log('this.gastos', this.gastos,'adjuntos', this.adjuntos);


    this.pdfService.generatePDFIslena(
      funcionario,this.gastos,
      this.adjuntos
    );
  }
  async cargarGastosAnticipos() {
    this.cargaFinalizada = false;
    this.labels = [];
    this.data = [];
    this.colors = [];
    this.total = 0;
    this.listaGastos = [];

    const labelMap = new Map(); // To store label counts

    const gastos =
      await this.gastosConAnticipoService.getGastosLineaAnticipoUsuariooPromise(
        this.id,
        this.usuariosService.usuario.usuario
      );

    this.gastos = gastos;
    this.gastosPendientes = gastos.filter((gasto) => gasto.estado === 'I');
    this.gastosRechazados = gastos.filter((gasto) => gasto.estado === 'R');
    this.gastosEnAprobacion = gastos.filter((gasto) => gasto.estado === 'P');
    this.gastosAprobados = gastos.filter((gasto) => gasto.estado === 'A');
    this.listaGastos = gastos;
    for (const gasto of this.listaGastos) {
      const tipoGasto = this.cuentasGastosService.cuentasGastos.find(
        (cg) => cg.gasto === gasto.iD_CUENTA_GASTO
      );
      this.total += gasto.monto;

      if (tipoGasto) {
        const label = tipoGasto.nombrE_GASTO;

        if (labelMap.has(label)) {
          labelMap.set(label, labelMap.get(label) + 1);
        } else {
          labelMap.set(label, 1);
        }
      }
    }

    // Fill labels, data, and colors based on the Map
    for (const [label, count] of labelMap.entries()) {
      this.labels.push(label);
      this.data.push(count);
      this.colors.push(this.servicioCompartidoService.getRandomColor());
    }

    this.cargaFinalizada = true;
    console.log('labels and data', this.labels, this.data);
  }

  async cargarGastosSinAnticipo() {
    const labelMap = new Map(); // To store label counts
console.log(
  this.servicioCompartidoService.periodoActual,
  'dataaa'
);
    const gastos =
      await this.gastosSinAnticipoService.syncGetGastosSinAnticipPeriodoUsuarioToPromise(
        this.id,
        this.usuariosService.usuario.id
      );
      console.log('gastos',gastos);
    this.gastos = gastos;
    this.listaGastos = gastos;
    for (const gasto of this.gastos) {
      const tipoGasto = this.cuentasGastosService.cuentasGastos.find(
        (cg) => cg.gasto === gasto.iD_CUENTA_GASTO
      );
      this.total += gasto.monto;

      if (tipoGasto) {
        const label = tipoGasto.nombrE_GASTO;

        if (labelMap.has(label)) {
          labelMap.set(label, labelMap.get(label) + 1);
        } else {
          labelMap.set(label, 1);
        }
      }
    }

    // Fill labels, data, and colors based on the Map
    for (const [label, count] of labelMap.entries()) {
      this.labels.push(label);
      this.data.push(count);
      this.colors.push(this.servicioCompartidoService.getRandomColor());
    }

    this.cargaFinalizada = true;
  }
  validarGastosSeleccionados(gastosLiquidar: any[]): boolean {
    if (gastosLiquidar.length === 0) {
      this.alertasService.message(
        environment.appName,
        'Debes de seleccionar un gasto antes de proceder'
      );
      return false;
    }
    return true;
  }
  liquidarGastos() {
    const gastosLiquidar = this.listaGastos.filter(g => g.seleccionado);

    const requiereValidacion = ['pendientes', 'rechazados'];

    if (requiereValidacion.includes(this.tab) && this.listaGastos.length > 0) {
      if (!this.validarGastosSeleccionados(gastosLiquidar)) { return; };
    }
    if (this.tab === 'resumen') { return; };
    if (this.tab === 'en-aprobacion') { return; };
this.presentConfirmacionEnvio();
    // Acción para tabs válidos
    console.log(gastosLiquidar);
  }
  async presentConfirmacionEnvio() {
    const alert = await this.alertController.create({
      header: environment.appName,
      message: '¿Desea enviar los gastos seleccionados para su respectiva aprobación?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'alert-cancel-button',
        },
        {
          text: 'Enviar',
          handler: () => {
           // this.enviarGastosSeleccionados();
          },
          cssClass: 'alert-confirm-button',
        }
      ],
      cssClass: 'custom-alert'
    });

    await alert.present();
  }

}
