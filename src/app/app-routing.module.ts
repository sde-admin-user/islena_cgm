import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { IntroGuard } from './guards/intro.guard';
import { SettingsGuard } from './guards/settings.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'inicio',
    pathMatch: 'full',
  },
  {
    path: 'calendario-popover',
    loadChildren: () =>
      import('./pages/calendario-popover/calendario-popover.module').then(
        (m) => m.CalendarioPopoverPageModule
      ),
  },
  {
    path: 'inicio',
    loadChildren: () =>
      import('./pages/inicio/inicio.module').then((m) => m.InicioPageModule),
    canActivate: [SettingsGuard],
  },
  {
    path: 'inicio-sesion',
    loadChildren: () =>
      import('./pages/inicio-sesion/inicio-sesion.module').then(
        (m) => m.InicioSesionPageModule
      ),
    canActivate: [IntroGuard],
  },
  {
    path: 'intro',
    loadChildren: () =>
      import('./pages/intro/intro.module').then((m) => m.IntroPageModule),
  },
  {
    path: 'lista-anticipos',
    loadChildren: () =>
      import('./pages/lista-anticipos/lista-anticipos.module').then(
        (m) => m.ListaAnticiposPageModule
      ),
  },
  {
    path: 'informacion',
    loadChildren: () =>
      import('./pages/informacion/informacion.module').then(
        (m) => m.InformacionPageModule
      ),
  },
  {
    path: 'nuevo-gasto-anticipo',
    loadChildren: () =>
      import('./pages/nuevo-gasto-anticipo/nuevo-gasto-anticipo.module').then(
        (m) => m.NuevoGastoAnticipoPageModule
      ),
  },
  {
    path: 'nuevo-gasto-sin-anticipo',
    loadChildren: () =>
      import(
        './pages/nuevo-gasto-sin-anticipo/nuevo-gasto-sin-anticipo.module'
      ).then((m) => m.NuevoGastoSinAnticipoPageModule),
  },
  {
    path: 'tipos-gastos',
    loadChildren: () =>
      import('./pages/tipos-gastos/tipos-gastos.module').then(
        (m) => m.TiposGastosPageModule
      ),
  },
  {
    path: 'editar-gasto',
    loadChildren: () =>
      import('./pages/editar-gasto/editar-gasto.module').then(
        (m) => m.EditarGastoPageModule
      ),
  },
  {
    path: 'editar-gasto-sin-anticipo',
    loadChildren: () =>
      import(
        './pages/editar-gasto-sin-anticipo/editar-gasto-sin-anticipo.module'
      ).then((m) => m.EditarGastoSinAnticipoPageModule),
  },
  {
    path: 'inicio',
    loadChildren: () =>
      import('./pages/inicio/inicio.module').then((m) => m.InicioPageModule),
  },
  {
    path: 'mi-perfil',
    loadChildren: () =>
      import('./pages/mi-perfil/mi-perfil.module').then(
        (m) => m.MiPerfilPageModule
      ),
  },

  {
    path: 'liquidaciones',
    loadChildren: () =>
      import('./pages/liquidaciones/liquidaciones.module').then(
        (m) => m.LiquidacionesPageModule
      ),
  },
  {
    path: 'formulario-liquidacion',
    loadChildren: () =>
      import(
        './pages/formulario-liquidacion/formulario-liquidacion.module'
      ).then((m) => m.FormularioLiquidacionPageModule),
  },
  {
    path: 'notificaciones',
    loadChildren: () =>
      import('./pages/notificaciones/notificaciones.module').then(
        (m) => m.NotificacionesPageModule
      ),
  },
  {
    path: 'detalle-notificaciones',
    loadChildren: () =>
      import(
        './pages/detalle-notificaciones/detalle-notificaciones.module'
      ).then((m) => m.DetalleNotificacionesPageModule),
  },

  {
    path: 'filtro-historial',
    loadChildren: () =>
      import('./pages/filtro-historial/filtro-historial.module').then(
        (m) => m.FiltroHistorialPageModule
      ),
  },
  {
    path: 'crear-editar-solicitud',
    loadChildren: () =>
      import(
        './pages/crear-editar-solicitud/crear-editar-solicitud.module'
      ).then((m) => m.CrearEditarSolicitudPageModule),
  },
  {
    path: 'recuperar-contrasena',
    loadChildren: () =>
      import('./pages/recuperar-contrasena/recuperar-contrasena.module').then(
        (m) => m.RecuperarContrasenaPageModule
      ),
  },

  {
    path: 'cambiar-contrasena',
    loadChildren: () =>
      import('./pages/cambiar-contrasena/cambiar-contrasena.module').then(
        (m) => m.CambiarContrasenaPageModule
      ),
  },
  {
    path: 'centros-de-costos',
    loadChildren: () =>
      import('./pages/centros-de-costos/centros-de-costos.module').then(
        (m) => m.CentrosDeCostosPageModule
      ),
  },
  {
    path: 'lista-periodos',
    loadChildren: () => import('./pages/lista-periodos/lista-periodos.module').then( m => m.ListaPeriodosPageModule)
  },
  {
    path: 'comentarios',
    loadChildren: () => import('./pages/comentarios/comentarios.module').then( m => m.ComentariosPageModule)
  },
  {
    path: 'tarjeta',
    loadChildren: () => import('./pages/tarjeta/tarjeta.module').then( m => m.TarjetaPageModule)
  },
 
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
