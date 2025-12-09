import { Component, ElementRef, Inject, OnInit, QueryList, ViewChild, ViewChildren } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import Swal from "sweetalert2";

interface IData {
    suplemento: ISuplemento;
}

interface IAcreditante {
    nombre: string;
}

@Component({
    selector: 'app-modalAcreditantes',
    templateUrl:  './modalAcreditantes.component.html',
    styleUrls: ['./modalAcreditantes.component.scss']
})
export class ModalAcreditantesComponent implements OnInit{

    htmlTitulo: string = '';

    vAcreditante: IAcreditante;
    lAcreditante: IAcreditante[] = [];

    displayedColumns: string[] = ['nombre'];
    dataSource = new MatTableDataSource<IAcreditante>(this.lAcreditante);

    @ViewChild('topElement') topElement!: ElementRef;
    @ViewChild('paginator') paginator!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rows!: QueryList<ElementRef<HTMLTableRowElement>>;
    //@ViewChild('pagFocus', { read: ElementRef }) pagFocus!: ElementRef;

    constructor(public _dialogRef: MatDialogRef<ModalAcreditantesComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private _dialog: MatDialog,
                public _wsCatalogosService: Ws_CatalogosService){

        this.vAcreditante = this.inicializaAcreditante();
    }

    ngOnInit(): void {
        this.htmlTitulo = 'ACREDITANTES' ;

        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));

        let operacion: number = 67;
        let parametros: string[] = [];
        parametros[0] = this._data.suplemento.codigo_fideicomiso; //fideicomiso
        parametros[1] = this._data.suplemento.codigo_suplemento; //suplemento
        
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this._wsCatalogosService.catalogoListado(operacion, parametros).subscribe(resultado => {
            
            if(resultado != null) {
                if(resultado != "") {
                    let table = resultado['NewDataSet'];
                    if(table != ""){
                        let array: [] = table['Table'];
    
                        array.forEach(element => {
                            let acreditante: IAcreditante = this.inicializaAcreditante();
    
                            acreditante.nombre = element['NOMBRE'] != undefined? element['NOMBRE'][0]: '';
    
                            this.lAcreditante.push(acreditante);
                        });
                        
                        if(this.lAcreditante.length > 0) {
                            this.dataSource = new MatTableDataSource<IAcreditante>(this.lAcreditante);
                            this.dataSource.paginator = this.paginator;
                            //setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
                        } else {
                            Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');    
                            this.cerrar();
                        }
                        
                        Swal.close();
                        
                    } else {
                        Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
                        this.cerrar();
                    }
                } else {
                    Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
                    this.cerrar();
                }
            } else {
                Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
                this.cerrar();
            }
        });
    }

    cerrar(): void {
        this._dialogRef.close(false);
    }

    pageChange(pageEvent: PageEvent){
        //setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    inicializaAcreditante(): IAcreditante{
        let acreditante: IAcreditante = {
            nombre: '',
        };

        return acreditante;
    }
} 