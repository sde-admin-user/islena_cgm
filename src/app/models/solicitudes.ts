export class Solicitudes {
  constructor(
    public id: number,
    public tipO_SOLICITUD: string,
    public referencia: string,
    public iD_SUCURSAL: number,
    public iD_USUARIO: number,
    public moneda: string,
    public fechA_INICIO: Date,
    public fechA_FIN: Date,
        public titulo: string,
    public descripcion: string,
    public estado: string,
    public montO_SOLICITADO: number,
    public montO_APROBADO: number,
    public aprobador: string,
    public resolucion: string
  ) {}
}
