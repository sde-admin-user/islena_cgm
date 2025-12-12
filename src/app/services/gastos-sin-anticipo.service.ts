import { Injectable } from '@angular/core';
import { GastoSinAnticipo } from '../models/gastoSinAnticipo';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GastosSinAnticipoService {
  periodo = null;
  usuarioPeriodo = null;
  gastos: GastoSinAnticipo[] = [];
  constructor(
    public http: HttpClient

  ) { }
  private getGastosSinAnticipo2(
    id: string,
    estado: string,
    value1: string,
    value2: string
  ) {
    let URL = this.getIRPURL('get/usuario/gastos/sin/anticipo/estado/rango/fecha?id=','');
    URL =
      URL +
      id +
      '&estado=' +
      estado +
      `&valor1=${value1}` +
      `&valor2=${value2}`;
    console.log('URL', URL);
    return this.http.get<GastoSinAnticipo[]>(URL);
  }
  syncGetGastosSinAnticipoToPromise2(
    id: any,
    estado: string,
    value1: string,
    value2: string
  ) {
    return this.getGastosSinAnticipo2(id, estado, value1, value2).toPromise();
  }
  private getIRPURL(api: string, id: string) {
    let test: string = '';

    if (!environment.prdMode) {
      test = environment.TestURL;
    }
    const URL = environment.preURL + test + environment.postURL + api + id;
    console.log(URL);
    return URL;
  }
  private getGastosSinAnticipo(id: number , estado: string, value1: string, value2: string) {
    let URL = this.getIRPURL(environment.getGastosSinAnticipoURL, '');
    URL = URL +id + '&estado=' + estado+`&valor1=${value1}`+`&valor2=${value2}`;
    console.log('URL', URL)
    return this.http.get<GastoSinAnticipo[]>(URL);

  }

  private getGastosSinAnticipTipo(id: number , tipo:string,  estado: string, value1: string, value2: string) {
    let URL = this.getIRPURL('get/usuario/gastos/sin/anticipo/tipo/rango/fecha?id=', '');
    URL = URL +id +'&tipo=' + tipo+ '&estado=' + estado+`&valor1=${value1}`+`&valor2=${value2}`;
    console.log('getGastosSinAnticipTipo', URL)
    return this.http.get<GastoSinAnticipo[]>(URL);

  }
  private getGastosSinAnticipPeriodoUsuario(id: number , idUsuario: number) {
    let URL = this.getIRPURL('get/periodo/liquidacion/gastos/sin-anticipo?id=', '');
    URL = URL +id +'&idUsuario=' + idUsuario;
    console.log('getGastosSinAnticipTipo', URL);
    return this.http.get<GastoSinAnticipo[]>(URL);

  }

  private getGastosSinAnticipoTipo(id: string , tipo: string, identificador: string) {
    let URL = this.getIRPURL(environment. getGastosSinAnticipoTipo, '');
    URL = URL +id + '&tipo=' + tipo+`&identificador=${identificador}`;
    console.log('URL', URL)
    return this.http.get<GastoSinAnticipo[]>(URL);

  }

  private deleteGastoSinAnticipo(id:number){
    let URL = this.getIRPURL(environment.deleteGastosSinAnticipos,'');
        URL = URL + id;
        const options = {
          headers:{
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
    return this.http.delete(URL,options);
  }


  syncGetGastosSinAnticipPeriodoUsuarioToPromise(id: number , idUsuario: number){

    return this.getGastosSinAnticipPeriodoUsuario(id,idUsuario).toPromise();
  }
syncGetGastosSinAnticipoToPromise(id: number , estado: string, value1: string, value2: string){

  return this.getGastosSinAnticipo(id,estado,value1,value2).toPromise();
}

syngGetGastosSinAnticipTipo(id: number ,tipo :string, estado: string, value1: string, value2: string){

  return this.getGastosSinAnticipTipo(id,tipo,estado,value1,value2).toPromise();
}

syncGetGastosSinAnticipoTipoToPromise(id: string , tipo: string, identificador: string){

  return this.getGastosSinAnticipoTipo(id,tipo,identificador).toPromise();
}
  postGastoSinAnticipo(gastoSinAnticipo: GastoSinAnticipo[]) {
    const URL = this.getIRPURL(environment.postGastosSinAnticipos, ``);
    const options = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    };
    console.log(JSON.stringify(gastoSinAnticipo));
    return this.http.post(URL, JSON.stringify(gastoSinAnticipo), options);
  }
  putGastoConAnticipo(gastoSinAnticipo: GastoSinAnticipo) {
    let URL = this.getIRPURL(environment.putGastosSinAnticipos, ``);
    URL = URL + gastoSinAnticipo.id;
    const options = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    };
    console.log(JSON.stringify(gastoSinAnticipo));
    return this.http.put(URL, JSON.stringify(gastoSinAnticipo), options);
  }

  syncPostGastoSinAnticipoToPromise(gastoSinAnticipo: GastoSinAnticipo[]) {
    return this.postGastoSinAnticipo(gastoSinAnticipo).toPromise();
  }
  syncPutGastoSinAnticipoToPromise(gastoSinAnticipo: GastoSinAnticipo) {
    return this.putGastoConAnticipo(gastoSinAnticipo).toPromise();
  }



  async sincronizarGastosSinAnticipos(id:number, valor1:string, valor2:string) {
   return this.syncGetGastosSinAnticipoToPromise(id,'',valor1,valor2);

  }

  syncDeleteGastoSinAnticipoToPromise(id:number){

    return this.deleteGastoSinAnticipo(id).toPromise();
  }
}
