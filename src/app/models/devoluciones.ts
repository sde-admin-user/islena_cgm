export class Devoluciones {
  constructor(
    public id: number,
    public estado: string,
    public usuario: string,
    public anticipo: boolean,
    public referencia: string,
    public usuariO_APROBADOR: string,
    public metodO_DEVOLUCION: string,
    public cuenta: string,
    public telefono: string,
    public justificacion: string,
    public descripcion: string,
    public adjunto: string,
    public monto: number,
    public obvervaciones: string
  ) {}
}
