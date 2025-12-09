import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren, Renderer2, Inject } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { Helper } from "src/app/helpers/helper";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";
import { ExpedientesLegalesModalComponent } from "./expedientes-legales.modal.component";
import { ModalAcreditantesComponent } from "../../modalAcreditantes/modalAcreditantes.component";

@Component({
    selector: 'app-expedientes-legales',
    templateUrl:  './expedientes-legales.component.html',
    styleUrls: ['./expedientes-legales.component.scss']
})
export class ExpedientesLegalesComponent implements OnInit{

    range = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    vUsuario$: IUsuario;
    
    htmlClave: string = '';
    htmlAlias: string = '';
    htmlInicio: Date;
    htmlFin: Date;

    htmlConteoSuplemento: number = 0;

    vSuplemento: ISuplemento;
    lSuplemento: ISuplemento[] = [];
    
    displayedColumnsSuplemento: string[] = ['clave', 'fecha_suplemento', 'alias', 'acreditante'];
    dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);

    @ViewChild('fileInput') fileInput!: ElementRef;
    @ViewChild('topElement') topElement!: ElementRef;
    @ViewChild('paginatorSuplemento') paginatorSuplemento!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsSuplemento!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusSuplemento', { read: ElementRef }) pagFocusSuplemento!: ElementRef;
    
    constructor(private _wsCatalogosService: Ws_CatalogosService,
                private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        const today = new Date();
        this.htmlInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.htmlFin = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        
        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.vSuplemento = _wsCatalogosService.inicializaSuplemento();
        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    abrirModal(){
        if (this.vSuplemento === null || this.vSuplemento === undefined) {
            Swal.fire('Seleccione una suplemento', '', 'warning');
            return;
        }

        if(this.vSuplemento.id_suplemento == 0){
            Swal.fire('Seleccione una suplemento', '', 'warning');
            return;
        }

        const dialogRef = this._dialog.open(ExpedientesLegalesModalComponent, {
            data: {suplemento: this.vSuplemento, usuario: this.vUsuario$},
            width: '80%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }

    buscarSuplemento(tipo: number){
        document.getElementById("clave")?.blur();
        document.getElementById("alias")?.blur();

        let clave: string = '';
        if(this.htmlClave != '')
            clave = this.htmlClave;

        let alias: string = '';
        if(this.htmlAlias != '')
            alias = this.htmlAlias;

        let inicio: string = '';
        if(this.range.value.start != null)
            inicio = this.range.value.start.getDate().toString().padStart(2, "0") + '/' + (this.range.value.start.getMonth() + 1).toString().padStart(2, "0") + '/' + this.range.value.start.getFullYear();  

        let fin: string = '';
        if(this.range.value.end != null)
            fin = this.range.value.end.getDate().toString().padStart(2, "0") + '/' + (this.range.value.end.getMonth() + 1).toString().padStart(2, "0") + '/' + this.range.value.end.getFullYear();
        
        this.htmlConteoSuplemento = 0;
        this.lSuplemento = [];
        this.dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);
        this.vSuplemento = this._wsCatalogosService.inicializaSuplemento();
        this.paginatorSuplemento.pageIndex = 0;
        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;

        let operacion: number = 63;
        let parametros: string[] = [];
        parametros[0] = clave; //clave
        parametros[1] = alias; //alias
        parametros[2] = inicio; //inicio
        parametros[3] = fin; //fin

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this._wsCatalogosService.catalogoListado(operacion, parametros).subscribe(resultado => {
            if(resultado != "") {
                let table = resultado['NewDataSet'];
                if(table != ""){
                    let array: [] = table['Table'];

                    array.forEach(element => {
                        let suplemento: ISuplemento = this._wsCatalogosService.inicializaSuplemento();

                        suplemento.empresa = element['CDGEM'] != undefined? element['CDGEM'][0]: '';
                        suplemento.id_suplemento = element['CODIGO'] != undefined? Number(element['CODIGO'][0]): 0;
                        suplemento.codigo_suplemento = element['CODIGO'] != undefined? element['CODIGO'][0]: '';
                        suplemento.id_fideicomiso = element['CDGFID'] != undefined? Number(element['CDGFID'][0]): 0;
                        suplemento.codigo_fideicomiso = element['CDGFID'] != undefined? element['CDGFID'][0]: '';
                        suplemento.clave = element['CLAVE'] != undefined? element['CLAVE'][0]: '';
                        suplemento.alias = element['ALIAS'] != undefined? element['ALIAS'][0]: '';

                        let valor = element['FECSUP'] != undefined? element['FECSUP'][0]  : '';
                        
                        if(valor != '')
                            suplemento.fecha = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                        else
                            suplemento.fecha = '';

                        this.lSuplemento.push(suplemento);
                    });
                    
                    if(this.lSuplemento.length > 0) {
                        this.dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);
                        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
                        this.htmlConteoSuplemento = this.lSuplemento.length;
                        setTimeout(() => this.pagFocusSuplemento.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
                    } else {
                        Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');    
                    }
                    
                    Swal.close();
                    
                } else {
                    Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
                }
            } else {
                Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
            }
        });
    }

    limpiar(){
        this.range.reset();

        this.htmlConteoSuplemento = 0;
        this.vSuplemento = this._wsCatalogosService.inicializaSuplemento();
        this.lSuplemento = [];

        this.dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);
        this.paginatorSuplemento.pageIndex = 0;
        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
    }

    pageChangeSuplemento(pageEvent: PageEvent){
        setTimeout(() => this.pagFocusSuplemento.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    seleccionaSuplemento(item: ISuplemento): void {
        this.vSuplemento = item;
    }

    scrollToIndexSuplemento(): void {
        this.rowsSuplemento.changes.subscribe(a => a.forEach ((b: any, i: any) => {
            if(b.nativeElement.id == this.vSuplemento.clave.toString()){
                b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
            }
        }));
    }

    verAcreditante(row:any){
        if (row === null || row === undefined) {
            Swal.fire('Seleccione una suplemento', '', 'warning');
            return;
        }
        const dialogRef = this._dialog.open(ModalAcreditantesComponent, {
            data: {suplemento: row},
            width: '40%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }
}