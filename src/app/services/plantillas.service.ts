import { Injectable } from '@angular/core';
import { Correo } from '../models/correo';
import { UsuariosService } from './usuarios.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PlantillasService {
  constructor(public usuariosService: UsuariosService) {}
  aprobarSolicitud(toEmail: string,cCEmail: any, tipo: string, solicitud: any) {
    // el tipo puede ser A = Anticipo o T = Tarjeta, despues accion puede ser, E, eliminar, A, Actualizar,
    const email: Correo = {
      toEmail,
      cCEmail,
      file: null,
      subject: `Notificación: Solicitud ${
        tipo === 'A' ? 'de Anticipo' : 'de Creación de Tarjeta'
      }`,
      body: `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
      <p>Hola,</p>

      <p>Te informamos que se ha registrado una nueva solicitud <strong>${solicitud.descripcion}</strong>
      correspondiente al colaborador <strong>${this.usuariosService.usuario.nombre} ${this.usuariosService.usuario.apellido}</strong>.</p>

      <p>Por favor, toma en cuenta lo siguiente:</p>
      <ul>
        <li>La solicitud ya está disponible en el sistema para su revisión y gestión.</li>
        <li>Este mensaje es informativo y forma parte del flujo de notificaciones de la plataforma ${environment.appName}.</li>
        <li>No es necesario responder a este correo.</li>
      </ul>

      <p>Si tienes alguna duda o necesitas asistencia, no dudes en comunicarte con nuestro equipo de soporte.</p>

      <p style="margin-top: 30px;">Saludos,</p>
      <p>
        <strong>${environment.companyTiName}</strong><br>
        Aplicación ${environment.appName}<br>
        <a href="mailto:${environment.companyEmail}">${environment.companyEmail}</a><br>
        Teléfono: ${environment.companyPhone}
      </p>
    </div>
  `,
    };

    return email;
  }
  eliminarSolicitud(toEmail: string,cCEmail: any, tipo: string, solicitud: any) {
    const email: Correo = {
      toEmail,
      cCEmail,
      file: null,
      subject: `Notificación: Solicitud ${
        tipo === 'A' ? 'de Anticipo' : 'de Creación de Tarjeta'
      } Eliminada`,
     body: `
  <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
    <p>Hola,</p>

    <p>Queremos informarte que el colaborador <strong>${this.usuariosService.usuario.nombre} ${this.usuariosService.usuario.apellido}</strong> ha <strong>cancelado</strong> la solicitud <strong>${solicitud.descripcion}</strong>.</p>

    <p>Detalles importantes:</p>
    <ul>
      <li>La solicitud ha sido cancelada por el usuario y ya no está disponible para su gestión en el sistema.</li>
      <li>Este mensaje es informativo y forma parte del flujo de notificaciones de la plataforma <strong>${environment.appName}</strong>.</li>
      <li>No es necesario responder a este correo.</li>
    </ul>

    <p>Si tienes dudas o necesitas más información, por favor contacta a nuestro equipo de soporte.</p>

    <p style="margin-top: 30px;">Saludos,</p>
    <p>
      <strong>${environment.companyTiName}</strong><br>
      Aplicación ${environment.appName}<br>
      <a href="mailto:${environment.companyEmail}">${environment.companyEmail}</a><br>
      Teléfono: ${environment.companyPhone}
    </p>
  </div>
`,

    };

    return email;
  }
    enviarLiquidacionAnticipo(toEmail: string, cCEmail: any, liquidacion: any) {
  const email: Correo = {
    toEmail,
    cCEmail,
    file: null,
    subject: `Notificación: Envío de Liquidación de Anticipo`,
    body: `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <p>Hola,</p>

        <p>El colaborador <strong>${this.usuariosService.usuario.nombre} ${this.usuariosService.usuario.apellido}</strong>
        ha enviado una <strong>liquidación de anticipo</strong> para su revisión y gestión.</p>

        <p>Detalles de la liquidación:</p>
        <ul>
        <!--  <li>Descripción: <strong>${liquidacion.descripcion}</strong></li>  -->
          <li>Fecha de envío: <strong>${new Date().toLocaleDateString()}</strong></li>
          <!-- Agrega más detalles si lo deseas -->
        </ul>

        <p>Por favor, ingresa al portal administrador para continuar con el proceso de revisión.</p>

        <p>Este mensaje es informativo y forma parte del flujo de notificaciones de la plataforma. No es necesario responder a este correo.</p>

        <p style="margin-top: 30px;">Saludos,</p>
        <p>
          <strong>${environment.companyTiName}</strong><br>
          Aplicación ${environment.appName}<br>
          <a href="mailto:${environment.companyEmail}">${environment.companyEmail}</a><br>
          Teléfono: ${environment.companyPhone}
        </p>
      </div>
    `,
  };

  return email;
}
}
