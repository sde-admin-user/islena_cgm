import { Injectable } from '@angular/core';
import { PdfMakeWrapper } from 'pdfmake-wrapper';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { HttpClient } from '@angular/common/http';
import { ColonesPipe } from '../pipes/colones.pipe';
import { FileOpener } from '@ionic-native/file-opener/ngx';
import { Platform } from '@ionic/angular';
import { EstadosCuenta } from '../models/estadosCuenta';
// npm i pdfmake-wrapper --save --dev
// npm i pdfmake --save --dev
// npm i @ionic-native/file-opener --save --dev
// npm i cordova-plugin-file-opener2 --save --dev
// npm install @awesome-cordova-plugins/file-opener --save --dev
interface productsToAdd {
  id: number;
  total: number;
  units: number;
  subTotal: number;
  tax: number;
  taxPercentage: number;
  product: any;
}
import { Txt, Table, Img } from 'pdfmake-wrapper';
import { environment } from 'src/environments/environment';
//import * as pdfFonts from 'pdfmake/build/vfs_fonts';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  constructor(
    public http: HttpClient,
    public fileOpener: FileOpener,
    public platform: Platform
  ) {}

  getFormattedDate(date) {
    let year = date.getFullYear();
    let month = (1 + date.getMonth()).toString().padStart(2, '0');
    let day = date.getDate().toString().padStart(2, '0');

    return day + '/' + month + '/' + year;
  }

  generatePDF(linea: EstadosCuenta, gastos: any[]) {
    this.http
      .get('assets/islena.png', { responseType: 'blob' })
      .subscribe((res) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          var base64data = reader.result;
          console.log(base64data);

          this.rellenarpdf(base64data, linea, gastos);
        };

        reader.readAsDataURL(res);
      });
  }

  async rellenarpdf(image, linea: any, gastos: any[]) {
    const pdf = new PdfMakeWrapper();
    pdf.pageSize('A4');
    pdf.pageMargins([30, 40, 30, 40]);

    pdf.info({
      title: 'Estado de cuenta',
      author: 'autor',
      subject: 'Estado Cuenta',
    });

    let header = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: [100, '*', 80],
        body: [
          [
            { image: image, width: 80 },
            [
              { text:environment.company, fontSize: 12, bold: true },
              { text: 'Reporte Estado De Cuenta', fontSize: 10 },
              { text: '' },
            ],
            { text: this.getFormattedDate(new Date()), fontSize: 10 },
          ],
          [{ text: '', margin: [0, 10, 0, 0] }, '', ''],
          [
            { text: 'Fecha Inicio Corte:', bold: true },
            this.getFormattedDate(new Date()),
            '',
          ],
          [
            { text: 'Fecha Fin Corte:', bold: true },
            this.getFormattedDate(new Date()),
            '',
          ],
          [{ text: 'Usuario:', bold: true }, linea.iD_USUARIO, ''],
          [{ text: 'Moneda:', bold: true }, 'Colones', ''],
          [
            { text: 'Monto:', bold: true },
            ColonesPipe.prototype.transform(linea.monto, 2, '.', ',', ''),
            '',
          ],
          [
            { text: 'Consumido:', bold: true },
            ColonesPipe.prototype.transform(linea.utilizado, 2, '.', ',', ''),
            '',
          ],
          [
            { text: 'Restante:', bold: true },
            ColonesPipe.prototype.transform(linea.restante, 2, '.', ',', ''),
            '',
          ],
          [
            {
              text: 'Desgloce Gastos',
              alignment: 'left',
              margin: [0, 15, 0, 10],
              bold: true,
            },
            '',
            '',
          ],
        ],
      },
    };

    let body = {
      layout: 'lightHorizontalLines',
      table: {
        headerRows: 1,
        widths: [90, 60, 80, 100, 70],
        body: [
          ['Factura', 'Fecha', 'Proveedor', 'Descripción', 'Monto'], // Simple string headers
        ],
      },
    };

    let montos = {
      layout: 'noBorders',
      table: {
        headerRows: 1,
        widths: [90, 60, 80, 100, 70],
        body: [
          ['', '', '', '', ''],
          [
            '',
            '',
            '',
            'Total Gastos:',
            ColonesPipe.prototype.transform(linea.utilizado, 2, '.', ',', ''),
          ],
          [
            '',
            '',
            '',
            'Sobrantes:',
            ColonesPipe.prototype.transform(linea.restante, 2, '.', ',', ''),
          ],
        ],
      },
    };

    // Add expense rows - keeping it simple with strings
    for (let a = 0; a < gastos.length; a++) {
      body.table.body.push([
        gastos[a].referencia || '',
        this.getFormattedDate(new Date(gastos[a].fecha)),
        gastos[a].proveedor || '',
        gastos[a].descripcion || '',
        ColonesPipe.prototype.transform(gastos[a].total, 2, '.', ',', ''),
      ]);
    }

    // Add all content and generate PDF
    pdf.add([header, body, montos]);

    if (!this.platform.is('mobileweb')) {
      pdf.create().download('estado cuenta');
      pdf.create().getBase64((base64URL) => {
        console.log('base64URL', base64URL);
        return this.save(base64URL);
      });
    } else {
      pdf.create().download('estado cuenta');
    }
  }
  generatePDFIslena(funcionario: any, gastos: any[]) {
    this.http
      .get('assets/islena.png', { responseType: 'blob' })
      .subscribe((res) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          var base64data = reader.result;
          console.log(base64data);

          this.rellenarPdfIslena(base64data, funcionario, gastos);
        };

        reader.readAsDataURL(res);
      });
  }
async rellenarPdfIslena(image, funcionario: any, gastos: any[]) {
  const pdf = new PdfMakeWrapper();
  pdf.pageSize('A4');
  pdf.pageMargins([30, 40, 30, 40]);

  pdf.info({
    title: 'Distribuidora Isleña de Alimentos',
    author: 'Isleña',
    subject: 'Reporte de Gastos',
  });

  // Header con logo y información de empresa
  let headerSection = {
    layout: 'noBorders',
    table: {
      headerRows: 1,
      widths: [120, '*', 120],
      body: [
        [
          { image: image, width: 100, alignment: 'center' },
          {
            stack: [
              { text: 'DISTRIBUIDORA ISLEÑA DE ALIMENTOS S.A.', fontSize: 12, bold: true, alignment: 'center' },
              { text: 'TELS: 2293-0609 • FAX: 2293-3231', fontSize: 10, alignment: 'center' },
              { text: '500 NORTE DE FLORIDA BEBIDAS', fontSize: 10, alignment: 'center' },
              { text: 'BARREAL DE HEREDIA', fontSize: 10, alignment: 'center' },
            ],
            margin: [0, 10, 0, 0]
          },
          {
            stack: [
              {
                text: `Fecha Presentación: ${this.getFormattedDate(new Date())}`,
                fontSize: 9,
                alignment: 'center',
                margin: [5, 5, 5, 5]
              }
            ],
            fillColor: '#CCCCCC',
            margin: [0, 15, 0, 0]
          }
        ]
      ]
    }
  };

  // Información del funcionario en dos columnas
  let infoSection = {
    layout: 'noBorders',
    table: {
      headerRows: 1,
      widths: ['25%', '25%', '25%', '25%'],
      body: [
        [
          { text: 'Funcionario', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
          { text: funcionario.nombre, margin: [5, 3, 5, 3] },
          { text: 'Motivo', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
          { text: 'VIATICOS', margin: [5, 3, 5, 3] }
        ],
        [
          { text: 'N. Identificación', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
          { text: funcionario.identificacion, margin: [5, 3, 5, 3] },
          { text: 'Fecha Salida', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
          { text: funcionario.fechaSalida , margin: [5, 3, 5, 3] }
        ],
        [
          { text: '', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
          { text: '', margin: [5, 3, 5, 3] },
          { text: 'Fecha Llegada', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
          { text: funcionario.fechaLlegada, margin: [5, 3, 5, 3] }
        ],
        // [
        //   { text: 'Departamento', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
        //   { text: funcionario.departamento || 'HORECA', margin: [5, 3, 5, 3] },
        //   { text: 'Localidad', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
        //   { text: funcionario.localidad || 'MONTEVERDE-PUNTARENAS', margin: [5, 3, 5, 3] }
        // ],
        // [
        //   { text: 'Ruta N°', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
        //   { text: funcionario.ruta || '19', margin: [5, 3, 5, 3] },
        //   { text: 'Tarjeta N°', bold: true, fillColor: '#E8E8E8', margin: [5, 3, 5, 3] },
        //   { text: funcionario.tarjeta || '4951', margin: [5, 3, 5, 3] }
        // ]
      ]
    }
  };

  // Tabla de gastos
  let gastosTable = {
    layout: {
      hLineWidth: function (i, node) {
        return (i === 0 || i === node.table.body.length) ? 1 : 0.5;
      },
      vLineWidth: function (i, node) {
        return 0.5;
      },
      hLineColor: function (i, node) {
        return '#CCCCCC';
      },
      vLineColor: function (i, node) {
        return '#CCCCCC';
      }
    },
    table: {
      headerRows: 1,
      widths: [60, 50, 120, 60, 50, 50, 60, 60],
      body: [
        [
          { text: 'Fecha Consumo', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'NI de Aut', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'Nombre del Negocio', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'NI de Factura', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'Desayuno ₡', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'Almuerzo ₡', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'Cena ₡', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] },
          { text: 'Hospedaje ₡', bold: true, fillColor: '#999999', color: 'white', fontSize: 9, alignment: 'center', margin: [2, 5, 2, 5] }
        ]
      ]
    }
  };

  // Agregar filas de gastos
  let totalDesayuno = 0;
  let totalAlmuerzo = 0;
  let totalCena = 0;
  let totalHospedaje = 0;

  for (let i = 0; i < gastos.length; i++) {
    const gasto = gastos[i];

    // Determinar color de fondo alternado
    const fillColor = i % 2 === 0 ? '#F5F5F5' : '#FFFFFF';

    // Determinar valores según tipo de gasto
    const desayuno = gasto.tipo === 'desayuno' ? gasto.monto : 0;
    const almuerzo = gasto.tipo === 'almuerzo' ? gasto.monto : 0;
    const cena = gasto.tipo === 'cena' ? gasto.monto : 0;
    const hospedaje = gasto.tipo === 'hospedaje' ? gasto.monto : 0;

    // Acumular totales
    totalDesayuno += desayuno;
    totalAlmuerzo += almuerzo;
    totalCena += cena;
    totalHospedaje += hospedaje;

    // Destacar montos con color de fondo
    const desayunoCell = desayuno > 0 ?
      { text: ColonesPipe.prototype.transform(desayuno, 2, '.', ',', ''), fillColor: '#CCFF99', fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] } :
      { text: '', fillColor: fillColor, fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] };

    const almuerzoCell = almuerzo > 0 ?
      { text: ColonesPipe.prototype.transform(almuerzo, 2, '.', ',', ''), fillColor: '#CCFF99', fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] } :
      { text: '', fillColor: fillColor, fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] };

    const cenaCell = cena > 0 ?
      { text: ColonesPipe.prototype.transform(cena, 2, '.', ',', ''), fillColor: '#CCFF99', fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] } :
      { text: '', fillColor: fillColor, fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] };

    const hospedajeCell = hospedaje > 0 ?
      { text: ColonesPipe.prototype.transform(hospedaje, 2, '.', ',', ''), fillColor: '#CCFF99', fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] } :
      { text: '', fillColor: fillColor, fontSize: 9, alignment: 'right', margin: [2, 3, 2, 3] };

    gastosTable.table.body.push([
      { text: this.getFormattedDate(new Date(gasto.fecha)), fillColor: fillColor, fontSize: 9, alignment: 'center', margin: [2, 3, 2, 3] } as any,
      { text: gasto.numeroAutorizacion || '', fillColor: fillColor, fontSize: 9, alignment: 'center', margin: [2, 3, 2, 3] } as any,
      { text: gasto.negocio || '', fillColor: fillColor, fontSize: 9, alignment: 'left', margin: [2, 3, 2, 3] } as any,
      { text: gasto.numeroFactura || '', fillColor: fillColor, fontSize: 9, alignment: 'center', margin: [2, 3, 2, 3] } as any,
      desayunoCell as any,
      almuerzoCell as any,
      cenaCell as any,
      hospedajeCell as any
    ]);
  }

  // Fila de totales
  gastosTable.table.body.push([
    { text: 'Total General', bold: true, fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'center', margin: [2, 5, 2, 5] } as any,
    { text: '', fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'center', margin: [2, 5, 2, 5] } as any,
    { text: '', fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'center', margin: [2, 5, 2, 5] } as any,
    { text: ColonesPipe.prototype.transform(totalDesayuno + totalAlmuerzo + totalCena + totalHospedaje, 2, '.', ',', ''), bold: true, fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'right', margin: [2, 5, 2, 5] } as any,
    { text: ColonesPipe.prototype.transform(totalDesayuno, 2, '.', ',', ''), bold: true, fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'right', margin: [2, 5, 2, 5] } as any,
    { text: ColonesPipe.prototype.transform(totalAlmuerzo, 2, '.', ',', ''), bold: true, fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'right', margin: [2, 5, 2, 5] } as any,
    { text: ColonesPipe.prototype.transform(totalCena, 2, '.', ',', ''), bold: true, fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'right', margin: [2, 5, 2, 5] } as any,
    { text: ColonesPipe.prototype.transform(totalHospedaje, 2, '.', ',', ''), bold: true, fillColor: '#666666', color: 'white', fontSize: 10, alignment: 'right', margin: [2, 5, 2, 5] } as any
  ]);

  // Sección de declaración y firmas
  let footerSection = {
    layout: 'noBorders',
    table: {
      headerRows: 1,
      widths: ['*'],
      body: [
        [{ text: 'Valor en letras: _________', fontSize: 10, margin: [0, 20, 0, 10] }],
        [
          {
            table: {
              headerRows: 1,
              widths: ['*', '*'],
              body: [
                [
                  {
                    stack: [
                      { text: 'Declaro bajo juramento que lo arriba expuesto es una relación correcta', fontSize: 9, margin: [5, 5, 5, 2] },
                      { text: 'de los gastos incurridos en asuntos oficiales', fontSize: 9, margin: [5, 2, 5, 5] }
                    ],
                    border: [true, true, true, true]
                  },
                  {
                    stack: [
                      { text: 'Revisada y Autorizada por:', fontSize: 9, alignment: 'center', margin: [5, 5, 5, 2] },
                      { text: 'Supervisor', fontSize: 9, alignment: 'center', margin: [5, 2, 5, 5] }
                    ],
                    border: [true, true, true, true]
                  }
                ]
              ]
            },
            layout: {
              hLineWidth: function (i, node) {
                return 1;
              },
              vLineWidth: function (i, node) {
                return 1;
              }
            }
          }
        ],
        [{ text: '', margin: [0, 30, 0, 0] }],
        [
          {
            table: {
              headerRows: 1,
              widths: ['*', '*'],
              body: [
                [
                  {
                    stack: [
                      { text: funcionario.nombre || 'BISMARK FIGUEROA CHAVES', fontSize: 10, alignment: 'center', margin: [5, 30, 5, 5] },
                      { text: 'Firma del Funcionario', fontSize: 9, alignment: 'center', margin: [5, 5, 5, 5] }
                    ]
                  },
                  {
                    stack: [
                      { text: '', fontSize: 10, alignment: 'center', margin: [5, 30, 5, 5] },
                      { text: 'VºBº Departamento Financiero', fontSize: 9, alignment: 'center', margin: [5, 5, 5, 5] }
                    ]
                  }
                ]
              ]
            },
            layout: 'noBorders'
          }
        ]
      ]
    }
  };

  // Agregar todas las secciones al PDF
  pdf.add([
    headerSection,
    { text: '', margin: [0, 15, 0, 0] },
    infoSection,
    { text: '', margin: [0, 15, 0, 0] },
    gastosTable,
    footerSection
  ]);

  // Generar PDF
  if (!this.platform.is('mobileweb')) {
    pdf.create().download('reporte_gastos_islena');
    pdf.create().getBase64((base64URL) => {
      console.log('base64URL', base64URL);
      return this.save(base64URL);
    });
  } else {
    pdf.create().download('reporte_gastos_islena');
  }
}


  async save(base64URL) {
    let path = `pdf/reporte_${Date.now()}.pdf`;
    const saveFile = await Filesystem.writeFile({
      path,
      data: base64URL,
      directory: Directory.Documents,
      recursive: true,
    });

    this.fileOpener.open(saveFile.uri, 'application/pdf');
  }
}
