import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { cuentasGastos } from '../models/cuentsaGastos';
import { AprobadoresService } from './aprobadores.service';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FlujoAnticiposService {
flujos:any = [];
  constructor(
    public http:HttpClient,
    public aprobadoresService: AprobadoresService
  ) { }

getAPI(api:string){

  let test = "";
  if(!environment.prdMode) test = environment.TestURL;
  const URL = environment.preURL + test + environment.postURL + api;
  return URL;
}

async cargarFlujos(idSucursal, tipo, paso?) {
  console.log('paso', paso);
  this.aprobadoresService.aprobadores = [];
  let flujos: any =
    await this.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
    idSucursal,
    tipo
    );

  if (flujos.length === 0) {
    flujos =
      await this.syncGetFlujoAprobacionesSucursalesProcesoToPromise(
        1,
       tipo// 'AS'
      );
  }
   // Fix: Assign the filtered result back to flujos
  if (paso) {
    flujos = flujos.filter(f => f.id === paso);
  }
  this.flujos = flujos.sort(
    (a, b) => a.niveL_APROBACION - b.niveL_APROBACION
  );
  console.log('flujos', this.flujos);
  if (this.flujos.length > 0) {
    await this.aprobadoresService.cargarAprobadores(this.flujos[0].id);
  }
}

private getFlujoAnticipos(){
  const URL = this.getAPI('get/flujo/aprobaciones');
      return this.http.get<any[]>(URL);
}
private getFlujoAprobacionesSucursalesProceso(sucursal:number,proceso: string){
  const URL = this.getAPI(`get/flujo/aprobaciones?sucursal=${sucursal}&proceso=`+proceso);
  console.log('URL',URL);
      return this.http.get<any[]>(URL);
}


private postFlujoAnticipo(flujoAnticipo: any){
  const URL = this.getAPI('post/flujo/aprobacion');
  const options = {
    headers: {
      'Content-Type':'application/json',
      'Accept':'application/json',
      'Access-Control':'*'
    }
  }
  console.log(URL)
  return this.http.post(URL, flujoAnticipo, options);

}


private putFlujoAnticipo(flujoAnticipo:any){
  let URL = this.getAPI('put/flujo/aprobacion?id=');
      URL = URL + flujoAnticipo.id
  const options = {
    headers:{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  }
  console.log(URL)
  console.log(flujoAnticipo)
  return this.http.put(URL,flujoAnticipo,options);
}

private delteFlujoanticipo(id:number){
  let URL = this.getAPI('delete/flujo/aprobacion?id=');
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




syncGetFlujoAnticiposToPromise(){
  return this.getFlujoAnticipos().toPromise();
}
syncGetFlujoAprobacionesSucursalesProcesoToPromise(sucursal,proceso:any){
  return this.getFlujoAprobacionesSucursalesProceso(sucursal,proceso).toPromise();
}



syncPostFlujoAnticipoToPromise(flujoAnticipo:any){
  return this.postFlujoAnticipo(flujoAnticipo).toPromise();
}
syncPutFlujoAnticipoToPromise(flujoAnticipo:any){
  return this.putFlujoAnticipo(flujoAnticipo).toPromise();
}


syncDeleteFlujoAnticipoToPromise(id:number){
  return this.delteFlujoanticipo(id).toPromise();
}

}
