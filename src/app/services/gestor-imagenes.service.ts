import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { AlertasService } from './alertas.service';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { LoadingController, Platform, ToastController, ModalController, AlertController, ActionSheetController, ActionSheetButton } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { UsuariosService } from './usuarios.service';
import { AdjuntosProcesosService } from './adjuntos-procesos.service';
import { ServicioCompartidoService } from './servicio-compartido.service';
// npm i @capacitor/camera --save --dev
// npm install @capacitor/filesystem --save --dev
let IMAGE_DIR = null;

interface LocalFile {
  fileName: string;
  path: string;
  data: string;
}
@Injectable({
  providedIn: 'root'
})
export class GestorImagenesService {
  newElement:boolean = false;
  images: LocalFile[] = [];
  imagenes:any[] =[];
  files: any[] =[];
imageURL =  "https://dev-coding.com/FUTPLAY_APIS_HOST/PerfilUsuarioUploads/Nelson-33.png";
  constructor(
    public http: HttpClient,
    private plt: Platform,
    public alertasService: AlertasService,
    public modalCtrl: ModalController,
    public loadingCtrl: LoadingController,
    public toastCtrl: ToastController,
    public alertCtrl: AlertController,
    public actionSheetCtrl: ActionSheetController,
    public usuariosService:UsuariosService,
    public ajuntosProcesosService:AdjuntosProcesosService,
    public servicioCompartidoService: ServicioCompartidoService
  ) { }


  resetMedia() {
    this.newElement = false;
    this.images = [];
    this.imagenes = [];
    this.files = [];
  }


  cerrarModal(valor){
    this.modalCtrl.dismiss({
      'data':valor
    });
  }

 

  async seleccionarArchivo(
    fechaInicio,
    fechaFin
  ): Promise<{
    NumeroConsecutivo: string | null;
    Emisor: string | null;
    Numero: string | null;
    Nombre: string | null;
    TotalVenta: string | null;
    TotalImpuesto: string | null;
    MontoDescuento: string | null;
    TotalOtrosCargos: string | null;
    FechaEmision:string | null;
  } | null> {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept =
        "image/*,application/pdf,application/xml,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel";
      input.multiple = true;

      input.onchange = async (event: Event) => {
        const target = event.target as HTMLInputElement;
        let extractedData: {
          NumeroConsecutivo: string | null;
          Emisor: string | null;
          Numero: string | null;
          Nombre: string | null;
          TotalVenta: string | null;
          TotalImpuesto: string | null;
          MontoDescuento: string | null;
          TotalOtrosCargos: string | null;
             FechaEmision:string | null;
        } | null = null;
        // && this.servicioCompartidoService.validarFecha(extractedData.FechaEmision)

        if (target.files && target.files.length > 0 ) {
          console.log("Archivos seleccionados:", target.files,'extractedData', extractedData);

          // Filtrar archivos válidos
          const validFiles = Array.from(target.files).filter((file) => {
            const esValido = this.esArchivoValido(file);
            if (!esValido) {
              console.warn("Archivo no válido:", file.name, "Tipo:", file.type);
            }
            return esValido;
          });

          if (validFiles.length > 0) {
            for (const file of validFiles) {
              console.log("Procesando archivo:", file.name);


              // Manejo de XML para extraer valores
              if (file.type === "application/xml" || file.name.endsWith(".xml")) {
                const validateExtractedData = await this.extraerNumeroConsecutivo(file);
                   console.log('extractedData', extractedData);
                   if(this.servicioCompartidoService.validarFecha(validateExtractedData.FechaEmision,fechaInicio,fechaFin)){
                      await this.procesarArchivo(file);
                      extractedData = validateExtractedData;
                   }
              }else {
                  await this.procesarArchivo(file);
              }
            }
          } else {
            console.error("No se seleccionaron archivos válidos.");
          }
        }

        resolve(extractedData);
      };

      input.click();
    });
  }

  async extraerDatosXML(file: File): Promise<{
    NumeroConsecutivo: string | null;
    Emisor: string | null;
    Numero: string | null;
    Nombre: string | null;
    TotalVenta: string | null;
    TotalImpuesto: string | null;
    MontoDescuento: string | null;
    TotalOtrosCargos: string | null;
       FechaEmision:string | null;
  } | null> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        try {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(reader.result as string, "application/xml");

          // Validación de errores en el XML
          if (xmlDoc.getElementsByTagName("parsererror").length > 0) {
            console.error("Error al parsear el XML:", reader.result);
            return resolve(null);
          }

          // Extraer valores del XML
          const extractValue = (tag: string) => xmlDoc.querySelector(tag)?.textContent || null;

          const data = {
            NumeroConsecutivo: extractValue("NumeroConsecutivo"),
            Emisor: extractValue("Emisor"),
            Numero: extractValue("Numero"),
            Nombre: extractValue("Nombre"),
            TotalVenta: extractValue("TotalVenta"),
            TotalImpuesto: extractValue("TotalImpuesto"),
            MontoDescuento: extractValue("MontoDescuento"),
            TotalOtrosCargos: extractValue("TotalOtrosCargos"),
            FechaEmision: extractValue("FechaEmision"),

          };

          resolve(data);
        } catch (error) {
          console.error("Error al procesar el XML:", error);
          resolve(null);
        }
      };

      reader.onerror = () => {
        console.error("Error al leer el archivo XML.");
        resolve(null);
      };

      reader.readAsText(file);
    });
  }
  async extraerNumeroConsecutivo(file: File): Promise<{
    NumeroConsecutivo: string | null;
    Emisor: string | null;
    Numero: string | null;
    Nombre: string | null;
    TotalVenta: string | null;
    TotalImpuesto: string | null;
    MontoDescuento: string | null;
    TotalOtrosCargos: string | null;
      FechaEmision:string | null;
  } | null> {
    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = () => {
        try {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(reader.result as string, "application/xml");

          // Validación de errores en el XML
          if (xmlDoc.getElementsByTagName("parsererror").length > 0) {
            console.error("Error al parsear el XML:", reader.result);
            return resolve(null);
          }

          // Función para extraer valores de nodos XML
          const extractValue = (tag: string) => xmlDoc.querySelector(tag)?.textContent || null;

          // Construcción del objeto con los valores extraídos
          const data = {
            NumeroConsecutivo: extractValue("NumeroConsecutivo"),
            Emisor: extractValue("Emisor"),
            Numero: extractValue("Numero"),
            Nombre: extractValue("Nombre"),
            TotalVenta: extractValue("TotalVenta"),
            TotalImpuesto: extractValue("TotalImpuesto"),
            MontoDescuento: extractValue("MontoDescuento"),
            TotalOtrosCargos: extractValue("TotalOtrosCargos"),
             FechaEmision: extractValue("FechaEmision"),
          };

          resolve(data);
        } catch (error) {
          console.error("Error al procesar el XML:", error);
          resolve(null);
        }
      };

      reader.onerror = () => {
        console.error("Error al leer el archivo XML.");
        resolve(null);
      };

      reader.readAsText(file);
    });
  }



  esArchivoValido(file: File): boolean {
    const validTypes = [
      'image/',
      'application/pdf',
      'application/xml',
      'text/xml', // ✅ Agregado para que acepte archivos XML correctamente
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];

    // Validar archivos sin tipo definido (ejemplo: .xml en Chrome)
    if (!file.type) {
      return file.name.endsWith('.xml'); // Aceptar XML basado en el nombre del archivo
    }

    return validTypes.some(type => file.type.startsWith(type));
  }



  // Process valid files (images and other files)
  async procesarArchivo(file: File) {
    // Add the file to the general files array
    this.files.push(file);

    // If it is an image, also add it to the images array with base64 encoding
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        // Add the base64 data of the image to the images array
        this.imagenes.push({ fileName: file.name, data: event.target?.result });
        console.log('Imagen añadida:', this.imagenes);
      };
      reader.readAsDataURL(file); // Convert the image to base64
    }

    // If it is not an image, handle it differently (e.g., store in a different way)
    else {
      // For non-image files, you can process them however you want
      console.log('Archivo no imagen procesado:', file);
      // You might want to upload it, store it, or take other actions here
      // Example: Save the file in a file system or process the data
    }

    console.log('Archivos:', this.files);
    console.log('Imágenes:', this.imagenes);
  }

  async enviarArchivos(idReferencia, tipo) {
    if (this.files.length === 0) {
      console.log('No hay archivos para enviar.');
      return;
    }

    // Usamos un contador para saber cuándo se han procesado todos los archivos
    let processedFiles = 0;

    for (let i = 0; i < this.files.length; i++) {
      // Verificar si el archivo realmente existe
      if (!this.files[i] || this.files[i].size === 0) {
        console.log(`El archivo ${i + 1} está vacío o no existe, se omite.`);
        processedFiles++;
        continue; // Omitir este archivo
      }

      const formData = new FormData();

      // Crear un nuevo Blob con el contenido del archivo, preservando su tipo
      const fileBlob = this.files[i].slice(
        0,
        this.files[i].size,
        this.files[i].type
      );

      // Crear un nuevo File con el nombre deseado y añadirlo al FormData
      const newFileName = `${this.files[i].name}`;  // O puedes usar otro nombre según lo necesites

      // Obtener la extensión del archivo de su MIME type (por ejemplo: .jpg, .pdf)
      const fileExtension = this.files[i].name.split('.').pop();  // Obtener la extensión del archivo

      // Generar un código aleatorio de 10 dígitos
      const randomCode = Math.floor(1000000000 + Math.random() * 9000000000); // Generar un número aleatorio de 10 dígitos

      // Formatear la etiqueta con el código aleatorio y la extensión
      const etiqueta = `${randomCode}.${fileExtension}`;

      let adjunto = {
        id: null,
        iD_USUARIO:this.usuariosService.usuario.id,
        iD_REFERENCIA: idReferencia,
        proceso: tipo,
        nombrE_ADJUNTO: newFileName,  // Asignamos el nuevo nombre
        etiqueta: etiqueta , // Asignamos la etiqueta
        fecha: new Date()
      };
await this.ajuntosProcesosService.syncPostAdjuntoProcesoToPromise(adjunto);
      console.log('adjunto', adjunto);

      const newFile = new File([fileBlob], etiqueta, {
        type: this.files[i].type,
      });

      formData.append('file', newFile);
      formData.append('etiqueta', etiqueta);  // Añadimos la etiqueta al form data
      formData.append('nombre_adjunto', newFileName);  // Añadimos el nombre al form data

      // Ajusta la URL según el endpoint de tu servidor
      this.http
        .post(
          environment.companyDomainApi + '/cargar/archivo/' + 'CGW/Adjuntos/',
          formData
        )
        .subscribe({
          next: (response) => {
            console.log('response', response);
            processedFiles++;
            // Si todos los archivos han sido procesados, limpiar la lista de archivos
            if (processedFiles === this.files.length) {
              this.files = [];  // Limpiar los archivos una vez procesados
              console.log('Todos los archivos han sido enviados.');
            }
          },
          error: (error) => {
            console.log('error', error);
            processedFiles++;
            // También limpiamos si ocurre un error, si es necesario
            if (processedFiles === this.files.length) {
              this.files = [];  // Limpiar los archivos en caso de error
            }
          },
        });
    }
  }








    async loadFiles() {
      // Inicializar el arreglo de imágenes
      this.imagenes = [];

      const loading = await this.loadingCtrl.create({
        message: 'Cargando Datos',
      });
      await loading.present();

      try {
        // Leer los archivos en el directorio
        const result = await Filesystem.readdir({
          path: IMAGE_DIR,
          directory: Directory.Data,
        });

        if (result.files) {
          // Agregar los archivos encontrados a la lista de imágenes
          this.imagenes.push(...result.files);
          console.log('Archivos:', result.files);
          console.log('Imagenes:', this.imagenes);
          // Cargar los datos de los archivos
          await this.loadFileData(result.files);
        }
      } catch (err) {
        // Si la carpeta no existe, crearla
        await Filesystem.mkdir({
          path: IMAGE_DIR,
          directory: Directory.Data,
        });
      } finally {
        loading.dismiss();
      }
    }

    // Obtener los datos base64 de las imágenes
    async loadFileData(fileNames: any) {
      for (let f of fileNames) {
        const filePath = `${IMAGE_DIR}/${f.name}`;

        try {
          // Leer el archivo
          const readFile = await Filesystem.readFile({
            path: filePath,
            directory: Directory.Data,
          });

          // Crear un objeto con el archivo y su data base64
          const file = {
            fileName: f.name,
            path: filePath,
            data: `data:image/jpeg;base64,${readFile.data}`,
          };

          // Hacer algo con la imagen, por ejemplo, agregarla a un arreglo
          this.imagenes.push(file);
        } catch (err) {
          console.error('Error al leer el archivo:', err);
        }
      }
    }

    async selectImage(source: string, location: string, newElement: boolean) {
      IMAGE_DIR = location;
      this.newElement = newElement;
      this.reset();
      await this.loadFiles();

      let cameraSource = null;
      // Fuente de la cámara, fotos o prompt
      switch (source) {
        case 'camera':
          cameraSource = CameraSource.Camera;
          break;
        case 'photos':
          cameraSource = CameraSource.Photos;
          break;
        case 'prompt':
          cameraSource = CameraSource.Prompt;
          break;
        default:
          cameraSource = CameraSource.Photos;
          break;
      }

      try {
        // Obtener la imagen desde la cámara o galería
        const image = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: CameraResultType.Uri,
          source: cameraSource,
        });

        console.log(image, 'before');

        if (image) {
          console.log(image);
          return this.saveImage(image);
        }
      } catch (err) {
        console.error('Error al obtener la imagen:', err);
      }
    }

    // Crear un nuevo archivo a partir de una imagen capturada
    async saveImage(photo: Photo) {
      try {
        const base64Data = await this.readAsBase64(photo);

        const fileName = `${new Date().getHours()}${new Date().getMilliseconds()}.${photo.format}`;

        const savedFile = await Filesystem.writeFile({
          path: `${IMAGE_DIR}/${fileName}`,
          data: base64Data,
          directory: Directory.Data,
        });

        // Agregar el archivo guardado al arreglo de imágenes
        this.imagenes.push(savedFile);
        console.log('Imagen guardada:', savedFile);

        // Recargar los archivos
        await this.loadFiles();
      } catch (err) {
        console.error('Error al guardar la imagen:', err);
      }
    }

    // Leer una imagen como base64
    private async readAsBase64(photo: Photo): Promise<string> {
      if (this.plt.is('hybrid')) {
        // Si es en entorno híbrido, leer como archivo
        const file = await Filesystem.readFile({
          path: photo.path,
        });
        return file.data;
      } else {
        // Si es en entorno web, leer como blob y convertir a base64
        const response = await fetch(photo.webPath);
        const blob = await response.blob();
        return await this.convertBlobToBase64(blob) as string;
      }
    }

    async reset() {
      this.imagenes = [];

      try {
        const fileEntries = await Filesystem.readdir({
          directory: Directory.Data,
          path: IMAGE_DIR,
        });

        if (fileEntries.files) {
          // Eliminar los archivos del directorio
          for (const f of fileEntries.files) {
            await Filesystem.deleteFile({
              directory: Directory.Data,
              path: `${IMAGE_DIR}/${f.name}`,
            });
          }
        }
      } catch (err) {
        console.error('Error al resetear los archivos:', err);
      }
    }








getURL( api: string ){

  let test: string = ''
  if ( !environment.prdMode ) {
    test = environment.TestURL;

  }
const URL = environment.preURL  + test +  environment.postURL + api;


  return URL;
}
private imagePost(data){


  let URL = this.getURL('cargar-archivo');
  const options   = {
    headers: {
      'enctype': 'multipart/form-data;',
      'Accept': 'plain/text',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT',
      'Access-Control-Allow-Headers': 'Authorization, Origin, Content-Type, X-CSRF-Token',

    }
  };

console.log('URL',URL,data, 'data post image', JSON.stringify(data))

  return this.http.post(URL,data, options);


}


syncImagePost(data){

return this.imagePost(data).toPromise();
}



// Helper function
convertBlobToBase64 = (blob: Blob) => new Promise((resolve, reject) => {
  const reader = new FileReader;
  reader.onerror = reject;
  reader.onload = () => {
      resolve(reader.result);
  };
  reader.readAsDataURL(blob);
});

// Convert the base64 to blob data
// and create  formData with it
async startUpload( ) {
  const response = await fetch(this.images[0].data);
  const blob = await response.blob();
  const formData = new FormData();
  formData.append('image', blob,this.images[0].fileName);

this.alertasService.presentaLoading('Guardando cambios..')
  this.syncImagePost(formData).then((resp:any)=>{
    this.alertasService.loadingDissmiss()
   this.modalCtrl.dismiss()
   //this.usuariosService.usuarioActual.usuario = resp.usuario

this.reset();
   // console.log(resp,'resp')
    this.images = [];

 },error=>{
  this.alertasService.loadingDissmiss()
  this.alertasService.message('SD1 Móvil', 'Lo sentimos algo salio mal')
 })


 // this.uploadData(formData);



}



async deleteImage(file: LocalFile) {

  await Filesystem.deleteFile({
      directory: Directory.Data,
      path: file.path
  });
  this.images = [];
  this.modalCtrl.dismiss(true)
  this.loadFiles();
 // this.presentToast('Archivo Removido');
}



}
