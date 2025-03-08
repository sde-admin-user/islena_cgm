import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Solicitudes } from '../models/solicitudes';

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {

  constructor(
    public http: HttpClient
    
      ) { }
    
    
    private getAPI(api:string){
    
      let test : string = '';
    
      if(!environment.prdMode)   test = environment.TestURL;
    
      const URL = environment.preURL+test+environment.postURL+api;
    
      return URL;
    
    }
    
    postSolicitud(solicitud: Solicitudes) {
      let URL = this.getAPI(environment.postSolicitud);
      URL = URL;
      const options = {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      };
      console.log(JSON.stringify(solicitud));
      return this.http.post(URL, JSON.stringify(solicitud), options);
    }

    
    putsolicitud(solicitud: Solicitudes) {
      let URL = this.getAPI(environment.putSolicitud);
      URL = URL + solicitud.id;
      console.log(URL,URL)
      const options = {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      };
      console.log(JSON.stringify(solicitud));
      return this.http.put(URL, JSON.stringify(solicitud), options);
    }
  
    private getSolicitudesUsuario(usuario:string){
      let URL = this.getAPI(environment.getSolicitudes);
          URL = URL + usuario ;
          console.log(URL)
          return this.http.get<Solicitudes[]>(URL);
    }

    syncGetSolicitudesUsuarioToPromise(usuario:string){
     return  this.getSolicitudesUsuario(usuario).toPromise();
    }
    syncPostSolicitudToPromise(solicitud: Solicitudes){
      return  this.postSolicitud(solicitud).toPromise();
     }
     syncPutSolicitudToPromise(solicitud: Solicitudes){
      return  this.putsolicitud(solicitud).toPromise();
     }
}
