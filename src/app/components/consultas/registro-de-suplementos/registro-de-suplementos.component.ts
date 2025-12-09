import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PDFDocumentProxy } from "ng2-pdf-viewer";
import { IArchivoRespuesta } from "src/app/interfaces/archivo.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { RegistroDeSuplementosService } from "src/app/services/registroDeSuplementos.service";
import { UsuarioService } from "src/app/services/usuario.service";
import { environment } from "src/environments/environment";
import Swal from "sweetalert2";
import { VisorPDFComponent } from "../../visorPDF/visorPDF.component";

interface IArchivo{
    nombre: string,
    url: string
}

@Component({
    selector: 'app-registro-de-suplementos',
    templateUrl:  './registro-de-suplementos.component.html',
    styleUrls: ['./registro-de-suplementos.component.scss']
})
export class RegistrodeSuplementosComponent implements OnInit{

    vUsuario$: IUsuario;
    vArchivoRespuesta: IArchivoRespuesta;
    vDirArchivos: string;
    lArchivo: IArchivo[] = [];

    mouse: boolean[] = [];
    loads: any[] = [];

    isButtonVisible = true;
    
    constructor(private _registroDeSuplementosService: RegistroDeSuplementosService,
                private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.vArchivoRespuesta = _registroDeSuplementosService.inicializaArchivoRespuesta();            
        this.vDirArchivos = environment.dirRegistroDeSuplementos;
    }

    ngOnInit(): void {
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
    
        this._registroDeSuplementosService.registroDeSuplementosConsulta(this.vUsuario$.id_empresa).subscribe(data => {
            Swal.close();
            this.vArchivoRespuesta = data;            
            if(this.vArchivoRespuesta.respuesta){
                
                for ( const item of this.vArchivoRespuesta.archivo ) {
                    this.lArchivo.push({nombre: item.ubicacion, url: this.vDirArchivos + item.ubicacion});
                }
                
                console.log(this.lArchivo);
                
            } else {
                Swal.close();
                Swal.fire('', this.vArchivoRespuesta.descripcion, 'warning');
            }
        }, 
        (error) => {
            console.error(error.error);
            
            Swal.close();
            Swal.fire({ 
                title: 'Ocurrio un error en el proceso', 
                text: error.error,
                showConfirmButton: false,
                icon: 'error'
            });
        });
    }

    descargarPDF(archivo : IArchivo): void {
        let link = document.createElement('a');
        const mimeType = "application/pdf";
        link.href = archivo.url;
        link.download = archivo.nombre;
        
        link.click();
    }

    leerMouse(i: number):boolean{
        return this.mouse[i];
    }  

    pageRendered(event: any, url : string){
        this.loads.forEach(element => {
            if (url == element) {
                element.paginaCargada = element.paginaCargada + 1;
                if (event.pageNumber === 1) { 
                    element.estatus = true;
                }
            }
        }); 
        let terminoProceso = true;
        this.loads.forEach(element => {
            if (!element.estatus) {
                terminoProceso = false;
            }
        });
        if (terminoProceso) Swal.close(); 

    }

    afterLoadComplete(pdf: PDFDocumentProxy, url : string){
        this.loads.forEach(element => {
            if (url == element) {
                element.numPages = pdf.numPages;
            }
        }); 
    }

    cambioMouse(i: number,value : boolean, item: IArchivo){
        this.mouse[i] = value;
        let array: string[] = item.nombre.split(".");
        let index = array.length - 1;

        if(array[index].toString().toUpperCase() != "PDF" ){
            this.isButtonVisible = false;
        } else {
            this.isButtonVisible = true;
        }
    }

    ver(item: IArchivo){
        const dialogRef = this._dialog.open(VisorPDFComponent, {
            data: {archivo : item, listArchivo: this.lArchivo},
            width: '40%',height : '90vh' 
            ,backdropClass: 'custom-dialog'
        }).afterClosed().subscribe((result: boolean) => {
        dialogRef.unsubscribe(); 
        });
    }
}