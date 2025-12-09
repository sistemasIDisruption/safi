import { CurrencyPipe, DOCUMENT } from "@angular/common";
import { Component, ElementRef, Inject, OnInit, QueryList, Renderer2, ViewChild, ViewChildren } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { IPasivoActivo, IPasivoActivoTabla } from "src/app/interfaces/pasivoActivo";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import Swal from "sweetalert2";
import { ModalAcreditantesComponent } from "../../modalAcreditantes/modalAcreditantes.component";

interface IData {
    datos: IPasivoActivo,
    usuario: IUsuario
}

@Component({
    selector: 'app-deuda-inversionistas-modal',
    templateUrl:  './deuda-inversionistas.modal.component.html',
    styleUrls: ['./deuda-inversionistas.modal.component.scss']
})
export class DeudaInversionistasModalComponent implements OnInit{

    htmlTitulo: string = '';

    lDatosTabla: IPasivoActivoTabla[] = [];

    displayedColumns: string[] = ['nopago', 'fecha', 'cantidad', 'capital', 'interes', 'estatus'];
    dataSource = new MatTableDataSource<IPasivoActivoTabla>(this.lDatosTabla);

    @ViewChild('paginator') paginator!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rows!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocus', { read: ElementRef }) pagFocus!: ElementRef;

    constructor(public _dialogRef: MatDialogRef<DeudaInversionistasModalComponent>,
                private _wsCatalogosService: Ws_CatalogosService,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private _dialog: MatDialog){

        this._dialogRef.disableClose = true;
    }

    ngOnInit(): void {
        this.htmlTitulo = 'DEUDA INVERSIONISTAS - ' + this._data.datos.alias;

        let operacion: number = 45;
        let parametros: string[] = [];
        parametros[0] = this._data.datos.codigo; //cdgclns
        parametros[1] = this._data.datos.ciclo; //ciclo
        parametros[2] = this._data.datos.clns;; //clns
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this._wsCatalogosService.catalogoListado(operacion, parametros).subscribe(resultado => {
            if(resultado != null){
                if(resultado != "") {
                    let table = resultado['NewDataSet'];
                    if(table != ""){
                        let array: [] = table['Table'];
    
                        array.forEach(element => {
                            let datosTabla: IPasivoActivoTabla = this._wsCatalogosService.inicializaPasivoActivoTabla();

                            datosTabla.cantidad = element['CANTIDAD'] != undefined? element['CANTIDAD'][0]: 0;
                            datosTabla.capital = element['CAPITAL'] != undefined? element['CAPITAL'][0]: 0;
                            datosTabla.cdgclns = element['CDGCLNS'] != undefined? element['CDGCLNS'][0]: '';
                            datosTabla.cdgem = element['CDGEM'] != undefined? element['CDGEM'][0]: '';
                            datosTabla.cdgpe = element['CDGPE'] != undefined? element['CDGPE'][0]: '';
                            datosTabla.ciclo = element['CICLO'] != undefined? element['CICLO'][0]: '';
                            datosTabla.clns = element['CLNS'] != undefined? element['CLNS'][0]: '';
                            datosTabla.fecha = element['FECHA'] != undefined? element['FECHA'][0]: '';
                            datosTabla.fecha_calc = element['FECHA_CALC'] != undefined? element['FECHA_CALC'][0]: '';
                            datosTabla.fecha_pago = element['FECHA_PAGO'] != undefined? element['FECHA_PAGO'][0]: '';
                            datosTabla.interes = element['INTERES'] != undefined? element['INTERES'][0]: 0;
                            datosTabla.moneda = element['MONEDA'] != undefined? element['MONEDA'][0]: '';
                            datosTabla.nopago = element['NOPAGO'] != undefined? element['NOPAGO'][0]: 0;
                            datosTabla.estatus = element['ESTATUS'] != undefined? element['ESTATUS'][0]: '';

                            this.lDatosTabla.push(datosTabla);
                        });
                        
                        if(this.lDatosTabla.length > 0) {
                            this.dataSource = new MatTableDataSource<IPasivoActivoTabla>(this.lDatosTabla);
                            this.dataSource.paginator = this.paginator;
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
            } else {
                Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
            }
        });
    }

    pageChange(pageEvent: PageEvent){
        setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    cancelar(): void{
        this._dialogRef.close(false);
    }

    verAcreditante(){
        if (this._data === null || this._data === undefined) {
            Swal.fire('No se puede realizar la busqueda debido a un error al cargar la información', '', 'warning');
            return;
        }

        let vSuplemento: ISuplemento = this._wsCatalogosService.inicializaSuplemento();
        vSuplemento.codigo_fideicomiso = this._data.datos.cdgfid;
        vSuplemento.codigo_suplemento = this._data.datos.cdgsup;

        console.log('suplemento', vSuplemento);
        

        const dialogRef = this._dialog.open(ModalAcreditantesComponent, {
            data: {suplemento: vSuplemento},
            width: '40%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }
}