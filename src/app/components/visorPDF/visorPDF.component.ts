import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PDFDocumentProxy, PdfViewerComponent } from "ng2-pdf-viewer";
import Swal from "sweetalert2";


interface IArchivo{
    nombre: string,
    url: string
}

interface IData {
    archivo: IArchivo;
    listArchivo: IArchivo[];
}

@Component({
    selector: 'app-visorPDF-modal',
    templateUrl:  './visorPDF.component.html',
    styleUrls: ['./visorPDF.component.scss']
})
export class VisorPDFComponent implements OnInit{

    @ViewChild(PdfViewerComponent) pdfViewerComponent!: PdfViewerComponent;

    htmlTitulo: string = '';
    listArchivo: IArchivo[] = [];
    loads: any[] = [];
    mouse: boolean[] = [];
    archivo!: IArchivo;
    zoom: number = 1;
    
    constructor(public _dialogRef: MatDialogRef<VisorPDFComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private _dialog: MatDialog){

        console.log(_data);
        
        this._dialogRef.disableClose = true;
        this.archivo = this._data.archivo;
        this.listArchivo = this._data.listArchivo;
    }

    ngOnInit(): void {
        this.htmlTitulo = 'DOCUMENTOS' ;

        Swal.fire({
            title: 'Procesando documento',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading(); 
    }

    cambioMouse(i: number,value : boolean){
        this.mouse[i] = value;
    }

    leerMouse(i: number):boolean{
       return this.mouse[i];
    }    
    
    addZoom(){
        this.zoom = this.zoom + .1;
    }

    minZoo(){
        this.zoom = this.zoom - .1;  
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

    cancelar(): void{
        this._dialogRef.close(false);
    }

    descargarPDF(): void {
        const pdfViewer = this.pdfViewerComponent.pdfViewer;
        if (pdfViewer && pdfViewer.pdfDocument && pdfViewer.pdfDocument.numPages > 0) {
            pdfViewer.pdfDocument.getData().then((data: Uint8Array) => {
                const blob = new Blob([data], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = this.archivo.nombre;
                link.click();
                URL.revokeObjectURL(url);
            }).catch(error => {
                console.error('Error al obtener los datos del PDF:', error);
            });
        } else {
            console.error('El PDF no está cargado o no se ha cargado correctamente.');
        }
    }

    cambioArchivo(incremento:boolean){
        if(this.listArchivo.length == 1) return;

        Swal.fire({
            title: 'Procesando documento',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading(); 
        let i = 0;
        for (let index = 0; index < this.listArchivo.length; index++) {
            const element = this.listArchivo[index];
            
            if (element == this.archivo) {
                i = index; 
            }
        } 
        if (incremento) {
            i = i + 1;
            if (i == this.listArchivo.length) {
               i = 0; 
            }
        }else{
            i = i - 1; 
            if (i < 0) {
                i = this.listArchivo.length - 1;
            }
        }
        console.log(i);
        console.log(this.listArchivo.length);
        
        let array = this.listArchivo[i].nombre.split(".");
        let ext = array[array.length - 1].toString().toLocaleUpperCase();

        if(ext == "PDF")
            this.archivo = this.listArchivo[i];
        else {
            this.archivo = this.listArchivo[i];
            this.cambioArchivo(incremento);
        }

    }
}