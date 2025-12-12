// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: true,
  adminClave: '@dmin2021*',

  preURL: 'https://islena.cr/',
  TestURL: '',
  preURL2: 'https://api_isa',
  postURL: 'pruebas/apis/control-viaticos/api/',
  OCApURL: 'ONE_OCAprob/',
  OCAprobURL: 'ONE_OCAprobQuery/',
  OCTransURL: 'ONE_OCTransQuery/',
  TipGastosURL: 'get/tipos/gastos',
  usuariosURL: 'ONE_Aut/',
  clientesURL: 'ClientesRut/',
  // SOFTLAND
  getusuariosSoftland: 'get/usuario?id=',
  // CORREO
  postCorreo: 'post/enviar/correo',
  // ANTICIPOS
  getAnticipo: 'get/anticipo?id=',
  getVistaAnticipoLineasAnticipo: 'get/vista/anticipo/linea/anticipo?id=',
  putAnticipoAPI: 'put/anticipo?id=',

  // LINEA ANTICIPOS
  getLineaAnticipo: 'get/linea/anticipo?id=',
  getVistaUsuarioLineaAnticipo: 'get/vista/usuario/linea/anticipo?id=',
  getVistaUsuarioLineaAnticipoHistorial:
    'get/vista/usuario/linea/anticipo/historial?id=',
  getVistaAnticipoReferencia: 'get/vista/anticipo/linea/anticipo?referencia=',
  getLineanticipo: 'get/linea/anticipo?id=',
  putLineaAnticipo: 'put/linea/anticipo?id=',
  // GASTOS CON ANTICIPO
  getGastosConAnticipo: 'get/gastos/linea/anticipo?id=',
  getGastosConAnticipoTipo: 'get/gastos/linea/anticipo/tipo?id=',
  getGastosConAnticipoEstado: 'get/gastos/linea/anticipo/estado/?id=',
  getGastosConAnticipoReferencia: 'get/anticipo?referencia=',
  postGastosConAnticipos: 'post/gasto/linea/anticipo',
  putGastosConAnticipos: 'put/gasto/linea/anticipo?id=',
  deleteGastosConAnticipos: 'delete/gasto/linea/anticipo?id=',
  // GASTOS SIN ANTICIPO
  getGastosSinAnticipoURL:
    'get/usuario/gastos/sin/anticipo/estado/rango/fecha?id=',
  postGastosSinAnticipos: 'post/gasto/sin/anticipo',
  putGastosSinAnticipos: 'put/gasto/sin/anticipo?id=',
  deleteGastosSinAnticipos: 'delete/gasto/sin/anticipo?id=',
  getGastosSinAnticipoTipo: 'get/gastos/sin/anticipo/tipo?id=',

  // SOBRANTES
  getUsuarioSobrante: 'get/sobrante/usuario?id=',
  getUsuarioSobrantes: 'get/sobrantes?usuario=',
  postSobrante: 'post/sobrante',
  putSobrante: 'put/sobrante?id=',
  deleteSobrante: 'delete/sobrante?id=',

  // ESTADOS CUENTA
  getUsuarioEstadosCuenta: 'get/usuario/estados/cuenta?id=',
  // COMPANIAS
  getCompanias: 'get/companias',
  // notificaciones

  getNotificacionesUsuario: 'get/notificaciones/usuario?id=',
  putNotificacion: 'put/notificacion?id=',

  // EXCEDENTES
  getUsuarioExcedentes: 'get/excedentes/usuario?id=',
  getUsuarioExcedente: 'get/excedentes/usuario?id=',
  getUsuarioExcedentes2: 'get/excedentes?usuario=',
  postExcedente: 'post/excedente',
  putExcedente: 'put/excedente?id=',
  deleteExcedente: 'delete/excedente?id=',
  // CUENTAS GASTOS
  getCompamiaCuentaGastos: 'get/compania/cuenta/gastos?id=',
  prdMode: false,
  getUsuarioCentroCosto: 'get/usuario/centro/costo?id=',
  postUsuarioCentroCosto: 'post/usuario/centro/costo',
  putUsuarioCentroCosto: 'put/usuario/centro/costo?id=',
  deleteUsuarioCentroCosto: 'delete/usuario/centro/costo?id=',
  putUsuario: 'put/usuario?id=',
  getSolicitudes: 'get/solicitudes?usuario=',
  postSolicitud: 'post/solicitud',
  putSolicitud: 'put/solicitud?id=',
  // new
  // aprobadores

  getAprobadores: 'get/aprobadores',
  getAprobadoresProceso: 'get/aprobadores?proceso=',
  postAprobador: 'post/aprobador',
  putAprobador: 'put/aprobador?id=',
  deleteAprobador: 'delete/aprobador?id=',
  getUsuarioID: 'get/usuario?correo=',
  // EMAIL
  postEmail: 'post/enviar/correo',
  rutaImagesTiposGastos: 'CGW/Tipos/Gastos/',
  companyDomainApi: 'https://islena.cr/pruebas/apis/control-viaticos/api',
  appName: 'SD1 Móvil',
  companyTiName: 'Soporte Isleña',
  companyEmail: 'soporte@di.cr',
  companyPhone: '2293-0609',
    correoDistribucionSolicitudes:'nelson@sde.cr',
  correoDistribucionGastosConAnticipo:'nelson@sde.cr',
  correoDistribucionGastosSinAnticipo:'nelson@sde.cr',
    company: 'Distribuidora Isleña',
    // aprobadores


};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
