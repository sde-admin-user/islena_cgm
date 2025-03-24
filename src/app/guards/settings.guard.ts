import { Injectable } from '@angular/core';
import { Router, CanActivate, NavigationEnd } from '@angular/router';
import { UsuariosService } from '../services/usuarios.service';
import { UsuarioCentrosCostosService } from '../services/usuario-centros-costos.service';
import { UsuarioCentroCosto } from '../models/usuarioCentroCosto';
import { SucursalesService } from '../services/sucursales.service';
import { filter } from 'rxjs/operators';
import { TiposGastosService } from '../services/tipos-gastos.service';
import { CuentasGastosService } from '../services/cuentas-gastos.service';
import { ProveedoresService } from '../services/proveedores.service';
import { GastosSinAnticipoService } from '../services/gastos-sin-anticipo.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsGuard implements CanActivate {
  constructor(
    private router: Router,
    private usuariosService: UsuariosService,
    private usuariosCentroCostosService: UsuarioCentrosCostosService,
    private sucursalesService: SucursalesService,
    public tiposGastosService: TiposGastosService,
    public cuentasGastosService: CuentasGastosService,
    public proveedoresService: ProveedoresService,
    public gastosSinAnticiposService: GastosSinAnticipoService
  ) {
    // Listen for route changes to trigger guard logic
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.checkUser());
  }

  async canActivate(): Promise<boolean> {

    return this.checkUser();
  }

  async cargarCentrosDeCosto(){

     this.usuariosCentroCostosService.centrosCostosUsuario  = [];
     this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento = [];

     this.usuariosCentroCostosService.centrosCostosUsuario =  await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
      'U',
      this.usuariosService.usuario.id
    );
    if(  this.usuariosService.usuario.iD_DEPARTAMENTO){
      this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento =
       await this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise(
        'D',
        this.usuariosService.usuario.iD_DEPARTAMENTO
      );
    }
    let periodo = localStorage.getItem('periodo');
    if(periodo){
      periodo = JSON.parse(periodo);
      this.gastosSinAnticiposService.periodo =  periodo;
    }
    let usuarioPeriodo = localStorage.getItem('usuarioPeriodo');
    if(usuarioPeriodo){
      usuarioPeriodo = JSON.parse(usuarioPeriodo);
      this.gastosSinAnticiposService.usuarioPeriodo =  usuarioPeriodo;
    }
    console.log('CCs usuario',this.usuariosCentroCostosService.centrosCostosUsuario);
    console.log('CCs departamento',this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento);
  }

  private async checkUser(): Promise<boolean> {
    let sucursales = await this.sucursalesService.syncGetSucursalesToPromise();
    this.sucursalesService.sucursales = sucursales;
    console.log('sucursales',sucursales)

    let tiposGastos = await this.tiposGastosService.syncGetTiposGastosToPtomise();
    this.tiposGastosService.tiposGastos = sucursales;
    console.log('tiposGastos',tiposGastos)
    let cuentasGastos = await this.cuentasGastosService.syncGetCompaniaCuentaGastosByIdToPromise(1);
    this.cuentasGastosService.cuentasGastos = cuentasGastos;
    console.log('cuentasGastos',cuentasGastos)
    let usuarios = await this.usuariosService.syncGetUsuariosToPromise();

        console.log('this.usuarios',usuarios)
        this.usuariosService.usuarios = usuarios;


    if (!this.usuariosService.usuario) {
      this.usuariosService.usuario = JSON.parse(localStorage.getItem('usuario'));

    }
    this.cargarCentrosDeCosto();
    if (!this.usuariosService.usuario){
      this.router.navigate(['/inicio-sesion']);
      return false;
    }
  }

  private async setCentroCosto(usuario: string): Promise<void> {
    const data: UsuarioCentroCosto[] = await this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(usuario);
    data.forEach((centro: UsuarioCentroCosto) => {
      if (centro.principal) {
        this.usuariosCentroCostosService.centroCosto = centro;
      }
    });
  }

}
