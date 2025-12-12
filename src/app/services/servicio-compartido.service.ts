import { Injectable } from '@angular/core';
import { AlertasService } from './alertas.service';
import { AnticiposService } from './anticipos.service';
import { GastosConAnticipoService } from './gastos-con-anticipo.service';
import { GastosSinAnticipoService } from './gastos-sin-anticipo.service';
import { TarjetasService } from './tarjetas.service';
import { NuevoGastoSinAnticipoPage } from '../pages/nuevo-gasto-sin-anticipo/nuevo-gasto-sin-anticipo.page';
import { NuevoGastoAnticipoPage } from '../pages/nuevo-gasto-anticipo/nuevo-gasto-anticipo.page';
import { ModalController } from '@ionic/angular';
import { EditarGastoPage } from '../pages/editar-gasto/editar-gasto.page';
import { EditarGastoSinAnticipoPage } from '../pages/editar-gasto-sin-anticipo/editar-gasto-sin-anticipo.page';
import { CuentasGastosService } from './cuentas-gastos.service';
import { UsuariosService } from './usuarios.service';
import { PeriodosLiquidacionesService } from './periodos-liquidaciones.service';
import { UsuariosPeriodosLiquidacionesService } from './usuarios-periodos-liquidaciones.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServicioCompartidoService {

  anticipo = null;
  anticipoLinea = null;
  periodoActual = null;


tarjetas: any[]=[];
tarjeta = null;
periodos: any[] = [];

gastos: any[] = [];
listaGastos: any[] = [];
pendientes = 0;
rechazados = 0;
enAprobacion = 0;
aprobados = 0;
id = null;
tipo = null;
formattedDate = null;
title: any = 'Resumen Gastos';
labels: any[] = [];
data: any[] = [];
cargaFinalizada = false;
colors = [
];
total = 0;


  constructor(
    public alertasService: AlertasService,
    public anticiposService: AnticiposService,
    public gastosConAnticipoService: GastosConAnticipoService,
    public gastosSinAnticiposService: GastosSinAnticipoService,
    public tarjetasService: TarjetasService,
    public modalCtrl: ModalController,
    public cuentasGastosService: CuentasGastosService,
    public usuariosService: UsuariosService,
    public gastosSinAnticipoService: GastosSinAnticipoService,
    public periodosLiquidacionesService: PeriodosLiquidacionesService,
    public usuariosPeriodosLiquidacionesService: UsuariosPeriodosLiquidacionesService
  ) { }

  getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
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
  async deleteGastoConAnticipo(gasto) {
    try {
      await this.alertasService.presentaLoading('Eliminando Gasto!');
      // Obtener anticipo y línea relacionados
      const [anticipo] = await this.anticiposService.syncGetUsuarioAnticipoBYId(this.anticipoLinea.id);
      const [linea] = await this.anticiposService.syncGetLineaUsuarioAnticipoBYId(this.anticipoLinea.iD_LINEA);
      // Actualizar montos del anticipo
      anticipo.utilizado -= gasto.total;
      anticipo.restante = anticipo.monto - anticipo.utilizado;
      // Actualizar montos de la línea
      linea.utilizado -= gasto.total;
      linea.restante = linea.monto - linea.utilizado;
      // Reflejar los cambios en la UI
      this.anticipoLinea.utilizado = linea.utilizado;
      this.anticipoLinea.restante = linea.restante;
      // Guardar los cambios
      await Promise.all([
        this.anticiposService.syncPutAnticipoToPromise(anticipo),
        this.anticiposService.syncPutLineaAnticipoToPromise(linea),
        this.gastosConAnticipoService.syncDeleteGastoConAnticipoToPromise(gasto.id),
      ]);
      // Refrescar datos en UI
      await this.cargarAnticipos();

    } catch (error) {
      console.error('Error eliminando gasto con anticipo:', error);
      // Podrías usar alertasService para mostrar un mensaje de error al usuario
    } finally {
      await this.alertasService.loadingDissmiss();
    }
  }

  async deleteGastoSinAnticipo(gasto,tipo) {
    await this.alertasService.presentaLoading('Eliminando Gasto!');
  await this.gastosSinAnticiposService.syncDeleteGastoSinAnticipoToPromise(
    gasto.id
  );
if(tipo === 'T'){
this.tarjeta.saldo += gasto.total;
localStorage.setItem('tarjeta',this.tarjeta);
await this.tarjetasService.syncPutTarjetaToPromise(this.tarjeta);
}
await this.cargarPeriodos('I','A');
   await this.alertasService.loadingDissmiss();
}

  async nuevoGastoAnticipo() {
    const modal = await this.modalCtrl.create({
      component: NuevoGastoAnticipoPage,
      cssClass: 'ui-modal',
      componentProps: {
        anticipo: this.anticipo
      },
      mode: 'md',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data) {
      await this.cargarAnticipos();
    }
  }


   async nuevoGastoSinAnticipo() {

      const modal = await this.modalCtrl.create({
        component: NuevoGastoSinAnticipoPage,
        cssClass: 'ui-modal',
        componentProps: {
    //     metodoPago:this.tipo
        },
        mode: 'md',
      });
      await modal.present();
      const { data } = await modal.onDidDismiss();
      if (data !== undefined) {
        await this.cargarPeriodos('I','A');
      }
    }

    async editarGasto(nuevoGasto: any, tipo) {

      // if (nuevoGasto.estado === 'A') {
      //   return this.alertasService.message(
      //     'SD1 Móvil',
      //     'Lo sentimos, no se pueden modificar gastos aprobados!..'
      //   );
      // }
      const modal = await this.modalCtrl.create({
        component: tipo === 'A'
          ? EditarGastoPage
          : EditarGastoSinAnticipoPage,
        mode: 'ios',
        cssClass: 'ui-modal',
        componentProps: {
          nuevoGasto:{...nuevoGasto},
        },
      });
      modal.present();
      const { data } = await modal.onDidDismiss();

      if (data !== undefined) {
       if(tipo === 'A'){
        await this.cargarGastosAnticipos(
          this.anticipo.id,
          'I'
        );
       }else {
        await this.cargarPeriodos('I','A');
       }
      }
    }

    imagenT(gastos: any) {
      const i = this.cuentasGastosService.cuentasGastos.findIndex(
        (e) => e.cuentA_ID === gastos.iD_CUENTA_GASTO
      );
      if (i >= 0) {
        return this.cuentasGastosService.cuentasGastos[i].imagen;
      }
    }

    resetData(){
      this.labels = [];
      this.data = [];
      this.colors = [];
      this.total = 0;
      this.gastos = [];
      this.listaGastos = [];
      this.pendientes = 0;
      this.rechazados = 0;
      this.enAprobacion = 0;
      this.aprobados = 0;
      this.periodos = [];
      this.gastos = [];
      this.periodoActual  = null;
      this.anticipo = null;
      this.anticipoLinea = null;
      this.tarjeta = null;
      this.tarjetas = [];
      localStorage.removeItem('periodos');
      localStorage.removeItem('gastos');
      localStorage.removeItem('periodoActual');
      localStorage.removeItem('anticipo');
      localStorage.removeItem('anticipoLinea');
      localStorage.removeItem('tarjeta');
      localStorage.removeItem('tarjetas');
    }
    async cargarGastosAnticipos(id: number, estado: string) {
      this.cargaFinalizada = false;
      this.labels = [];
      this.data = [];
      this.colors = [];
      this.total = 0;
      this.gastos = [];
      this.listaGastos = [];
      this.pendientes = 0;
      this.rechazados = 0;
      this.enAprobacion = 0;
      this.aprobados = 0;

      const labelMap = new Map(); // To store label counts

      const gastos =
        await this.gastosConAnticipoService.getGastosLineaAnticipoUsuariooPromise(
          id,
          this.usuariosService.usuario.usuario
        );

      this.gastos = gastos;
        this.listaGastos =  gastos.filter( g => g.estado === estado);
        this.pendientes = gastos.filter( g => g.estado === 'I').length;
        this.rechazados = gastos.filter( g => g.estado === 'R').length;
        this.enAprobacion = gastos.filter( g => g.estado === 'RA').length;

      for (const gasto of this.listaGastos) {
        const tipoGasto = this.cuentasGastosService.cuentasGastos.find(
          cg => cg.gasto === gasto.iD_CUENTA_GASTO
        );
        this.total += gasto.total;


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
        this.colors.push(this.getRandomColor());
      }

      this.cargaFinalizada = true;
      console.log('gastos', gastos);
    }

    async cargarGastosSinAnticipo(id: number, estado: string, tipo?: string){
       this.cargaFinalizada = false;
      this.labels = [];
      this.data = [];
      this.colors = [];
      this.total = 0;
      this.gastos = [];
      this.listaGastos = [];
      this.pendientes = 0;
      this.rechazados = 0;
      this.enAprobacion = 0;
      this.aprobados = 0;

      const labelMap = new Map(); // To store label counts

      const  gastos =
        await this.gastosSinAnticipoService.syncGetGastosSinAnticipPeriodoUsuarioToPromise(
          id,
          this.usuariosService.usuario.id
        );
        this.gastos = gastos;
        console.log('gastos',  this.gastos,'tipos', tipo);

        if(tipo){
      if(tipo === 'A'){
        this.listaGastos =  gastos.filter( g => g.estado === estado);
      }else {
        this.listaGastos =  gastos.filter( g => g.estado === estado && g.metodO_DE_PAGO === tipo);
      }
          this.pendientes = gastos.filter( g => g.estado === 'I' && g.metodO_DE_PAGO === tipo).length;
          this.rechazados = gastos.filter( g => g.estado === 'R' && g.metodO_DE_PAGO === tipo).length;
          this.enAprobacion = gastos.filter( g => g.estado === 'RA' && g.metodO_DE_PAGO === tipo).length;
          this.aprobados = gastos.filter( g => g.estado === 'A' && g.metodO_DE_PAGO === tipo).length;
        }else {
          const estad = estado === 'RA' ? 'RA' : estado;
          this.listaGastos =  gastos.filter( g => g.estado === estad);
          this.pendientes = gastos.filter( g => g.estado === 'I').length;
          this.rechazados = gastos.filter( g => g.estado === 'R').length;
          this.enAprobacion = gastos.filter( g => g.estado === 'RA').length;
          this.aprobados = gastos.filter( g => g.estado === 'A').length;
        }

        for (const gasto of this.listaGastos) {
          const tipoGasto = this.cuentasGastosService.cuentasGastos.find(
            cg => cg.gasto === gasto.iD_CUENTA_GASTO
          );
          this.total += gasto.total;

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
          this.colors.push(this.getRandomColor());
        }

        this.cargaFinalizada = true;
      }

      resetearDatos(){
        this.gastos  = [];
        this.id = null;
        this.tipo = null;
        this.formattedDate = null;
        this.title  = 'Resumen Gastos';
        this.labels  = [];
        this. data  = [];
        this.cargaFinalizada = false;
        this.colors = [
        ];
        this.total = 0;
      }


      async cargarAnticipos() {
        try {
          const vistaAnticiposLineasDisponibles = await this.anticiposService.syncGetVistaUsuarioLineaAnticipos(
            this.usuariosService.usuario.usuario
          );
console.log('vistaAnticiposLineasDisponibles',vistaAnticiposLineasDisponibles);
          if (!vistaAnticiposLineasDisponibles || vistaAnticiposLineasDisponibles.length === 0) {
            console.warn('No se encontraron anticipos.');
            return;
          }
          this.anticiposService.vistaAnticipo =  vistaAnticiposLineasDisponibles[0];
          this.anticipoLinea =  this.anticiposService.vistaAnticipo;
          const anticipo: any = await this.anticiposService.syncGetUsuarioAnticipoBYId(
            this.anticiposService.vistaAnticipo.id
          );
          console.log('anticipo',anticipo);

          if (anticipo && anticipo.length > 0) {

            this.anticipo = anticipo[0];
            await this.cargarGastosAnticipos(this.anticipo.id, 'I');
            // Guardar solo si hay datos válidos
           localStorage.setItem('anticipos', JSON.stringify(this.anticipo));
            localStorage.setItem('anticipo', JSON.stringify( this.anticipo));
            localStorage.setItem('anticipoLinea', JSON.stringify(this.anticipoLinea));

           // console.log('anticipos', anticipos);
          //  console.log('anticipoActual', this.anticipoActual);
           // console.log('vistaAnticipo', this.anticiposService.vistaAnticipo );
          } else {
            console.warn('No se encontró vistaAnticipo válida.');
          }

        } catch (error) {
          console.error('Error al cargar anticipos:', error);
        }
      }


      async  cargarPeriodos(estado: string, tipo?: string){
        this.periodos = [];
        this.periodoActual = null;
        const periodos: any[] =
        await this.periodosLiquidacionesService.syncGetPeriodoLiquidacionesToPromise();
        if(periodos.length === 0){
          this.resetData();
          this.cargaFinalizada = true;
          return;
        };

        for (const periodo of periodos) {
          const usuariosPeriodo =
            await this.usuariosPeriodosLiquidacionesService.syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
              periodo.id
            );

          const indexUsuario = usuariosPeriodo.findIndex(
            (u) => u.iD_USUARIO === this.usuariosService.usuario.id
          );

          if (indexUsuario >= 0 || periodo.niveL_VISIBILIDAD === 'PU') {
            this.periodos.push(periodo);
          }
    let usuarios =  [];
  if(this.periodos.length > 0){
        usuarios =    await this.usuariosPeriodosLiquidacionesService
    .syncGetUsuariosPeriodoLiquidacionesByPeriodoLiquidacionToPromise(
     this.periodos[0].id
    );
  }

  usuarios =
    usuarios.length > 0
      ? usuarios.filter(
          (u) => u.iD_USUARIO === this.usuariosService.usuario.id
        )
      : []; // 👈 se agregó `: []` para corregir la sintaxis

  console.log('usuario periodo', usuarios);

    if(usuarios.length > 0 && usuarios[0].estado === 'R' || usuarios.length > 0 && usuarios[0].estado === 'P'){
            this.periodoActual = this.periodos[0];
          this.gastosSinAnticipoService.periodo  = this.periodoActual;
              localStorage.setItem('periodos', JSON.stringify(this.periodos));
          localStorage.setItem('periodoActual', JSON.stringify( this.periodoActual));
          await this.cargarGastosSinAnticipo(
            this.periodoActual.id,
            estado,
             tipo
           );

    }

          console.log('periodos', this.periodos);
          console.log('periodoActual',  this.periodoActual);
        }

      }

       validarFecha(fecha,fecha1,fecha2){
          let isValid = true;
            const fechaInicial = new Date(
              fecha1
            );
            fechaInicial.setHours(0, 0, 0, 0);
            const fechaCorte = new Date(
              fecha2
            );
            fechaCorte.setHours(0, 0, 0, 0);
            const nuevaFecha = new Date(fecha);
            nuevaFecha.setHours(0, 0, 0, 0);
            if (nuevaFecha.getTime() > fechaCorte.getTime()) {
                isValid = false;
               this.usuariosService.presentAlert(
                environment.appName,
                'La fecha no pude ser mayor que la fecha de corte.'
              );
            }
            if (nuevaFecha.getTime() < fechaInicial.getTime()) {
                   isValid = false;
               this.usuariosService.presentAlert(
                environment.appName,
                'La fecha no pude ser menor que la fecha de inicial.'
              );
            }

          return isValid;
        }


}
