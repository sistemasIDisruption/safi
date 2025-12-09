import { DOCUMENT } from "@angular/common";
import { Component, Inject, OnInit, Renderer2 } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PDFDocumentProxy } from "ng2-pdf-viewer";
import { IArchivoRespuesta } from "src/app/interfaces/archivo.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { ReporteTrimestralService } from "src/app/services/reporteTrimestral.service";
import { environment } from "src/environments/environment";
import Swal from "sweetalert2";
import { VisorPDFComponent } from "../../visorPDF/visorPDF.component";
import { EstadosDeCuentaService } from "src/app/services/estadosDeCuenta.service";

interface IData {
    anio: number,
    mes: number,
    usuario: IUsuario
}

interface IArchivo{
    nombre: string,
    url: string
}

@Component({
    selector: 'app-estados-de-cuenta-modal',
    templateUrl:  './estados-de-cuenta.modal.component.html',
    styleUrls: ['./estados-de-cuenta.modal.component.scss']
})
export class EstadosDeCuentaModalComponent implements OnInit{

    htmlTitulo: string = '';
    vArchivoRespuesta: IArchivoRespuesta;
    vDirArchivos: string;
    lArchivo: IArchivo[] = [];

    mouse: boolean[] = [];
    loads: any[] = [];

    isButtonVisible = true;
    
    constructor(public _dialogRef: MatDialogRef<EstadosDeCuentaModalComponent>,
                private _renderer2: Renderer2,
                private _estadosDeCuentaService: EstadosDeCuentaService,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                @Inject(DOCUMENT) private _document: Document,
                private _dialog: MatDialog){

        this._dialogRef.disableClose = true;

        this.vArchivoRespuesta = _estadosDeCuentaService.inicializaArchivoRespuesta();            
        this.vDirArchivos = environment.dirEstadosDeCuenta;
    }

    ngOnInit(): void {
        this.htmlTitulo = 'Estados de cuenta correspondiente al año: ' + this._data.anio + ' y mes: ' + this._data.mes;

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
    
        this._estadosDeCuentaService.estadosDeCuentaConsulta(this._data.usuario.id_empresa, this._data.anio, this._data.mes).subscribe(data => {
            Swal.close();
            this.vArchivoRespuesta = data;
            
            if(this.vArchivoRespuesta.respuesta){

                for ( const item of this.vArchivoRespuesta.archivo ) {
                    this.lArchivo.push({nombre: item.ubicacion, url: this.vDirArchivos + this._data.anio + "/" + this._data.mes + "/" + item.ubicacion});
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

    cancelar(): void{
        this._dialogRef.close(false);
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