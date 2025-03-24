export interface UsuariosSoftland {
  id: number;
  iD_SUCURSAL: number;
  iD_DEPARTAMENTO: number;
  usuario: string;
  web: boolean; // new
  aprobador: boolean; // new
  nombre: string;
  departamento: string; // new
  clave: string;
  correo: string;
  estado: boolean;
  apellido: string;
  fecha: Date;
  seleccionado: boolean;
}
