export class GastoConAnticipo {
  constructor(
    public id: number,
    public iD_LINEA_ANTICIPO: number,
    public iD_CUENTA_GASTO: number,
    public iD_CENTRO_COSTO: number,
    public iD_PROVEEDOR: number,
    public iD_TIPO_FACTURA: string,
    public fecha: Date,
    public tarjeta: boolean,
    public excedente: boolean,
    public usuario: string,
    public referencia: string,
    public centrO_COSTOS: string,
    public cuentA_CONTABLE: string,
    public proveedor: string,
    public justificacion: string,
    public descripcion: string,
    public adjunto: string,
    public monto: number,
    public porcentajeiva: number,
    public montoiva: number,
    public estado: string,
    public observaciones: string
  ) {}
}
