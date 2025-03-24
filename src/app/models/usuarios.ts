export class Usuarios {
  constructor(
    public id: number,
    public iD_SUCURSAL: number,
    public iD_DEPARTAMENTO: number,
    public usuario: string,
    public web: boolean, // new
    public aprobador: boolean, // new
    public nombre: string,
    public departamento: string, // new
    public clave: string,
    public correo: string,
    public telefono: string,
    public estado: boolean,
    public apellido: string,
    public fecha: Date,
    public seleccionado: boolean
  ) {}
}
