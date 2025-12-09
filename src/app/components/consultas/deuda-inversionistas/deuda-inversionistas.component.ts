import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { Helper } from "src/app/helpers/helper";
import { IPasivoActivo } from "src/app/interfaces/pasivoActivo";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";
import { ModalAcreditantesComponent } from "../../modalAcreditantes/modalAcreditantes.component";
import { DeudaInversionistasModalComponent } from "./deuda-inversionistas.modal.component";

@Component({
    selector: 'app-deuda-inversionistas',
    templateUrl:  './deuda-inversionistas.component.html',
    styleUrls: ['./deuda-inversionistas.component.scss']
})
export class DeudaInversionistasComponent implements OnInit{

    range = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    vUsuario$: IUsuario;

    htmlClave: string = '';
    htmlAlias: string = '';
    htmlInicio: Date;
    htmlFin: Date;

    htmlConteo: number = 0;

    vDatos: IPasivoActivo;
    lDatos: IPasivoActivo[] = [];

    displayedColumns: string[] = ['acreditante', 'clave', 'alias', 'fecsup', 'cantentre', 'denominacion'];
    dataSource = new MatTableDataSource<IPasivoActivo>(this.lDatos);

    @ViewChild('fileInput') fileInput!: ElementRef;
    @ViewChild('topElement') topElement!: ElementRef;
    @ViewChild('paginator') paginator!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rows!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocus', { read: ElementRef }) pagFocus!: ElementRef;

    constructor(private _wsCatalogosService: Ws_CatalogosService,
                private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        const today = new Date();
        this.htmlInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.htmlFin = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.vDatos = _wsCatalogosService.inicializaPasivoActivo();
        this.dataSource.paginator = this.paginator;
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    abrirModal(){
        if (this.vDatos === null || this.vDatos === undefined) {
            Swal.fire('Seleccione un registro', '', 'warning');
            return;
        }

        const dialogRef = this._dialog.open(DeudaInversionistasModalComponent, {
            data: {datos: this.vDatos, usuario: this.vUsuario$},
            width: '80%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }

    buscar(tipo: number){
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
        
        this.htmlConteo = 0;
        this.lDatos = [];
        this.dataSource = new MatTableDataSource<IPasivoActivo>(this.lDatos);
        this.vDatos = this._wsCatalogosService.inicializaPasivoActivo();
        this.paginator.pageIndex = 0;
        this.dataSource.paginator = this.paginator;

        let operacion: number = 47;
        let parametros: string[] = [];
        parametros[0] = clave; //clave
        parametros[1] = alias; //alias
        parametros[2] = inicio; //inicio
        parametros[3] = fin; //fin
        parametros[4] = ''; //moneda
        parametros[5] = ''; //asesor

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this._wsCatalogosService.infoRegistro(operacion, parametros).subscribe(resultado => {
            if(resultado != "") {
                let table = resultado['NewDataSet'];
                if(table != ""){
                    let array: [] = table['Table'];

                    array.forEach(element => {
                        let datos: IPasivoActivo = this._wsCatalogosService.inicializaPasivoActivo();

                        datos.codigo = element['CODIGO'] != undefined? element['CODIGO'][0]: '';
                        datos.ciclo = element['CICLO'] != undefined? element['CICLO'][0]: '';
                        datos.clns = element['CLNS'] != undefined? element['CLNS'][0]: '';
                        datos.inicio = element['INICIO'] != undefined? element['INICIO'][0]: '';
                        datos.cantentre = element['CANTENTRE'] != undefined? Number(element['CANTENTRE'][0]): 0;
                        datos.tasa = element['TASA'] != undefined? Number(element['TASA'][0]): 0;
                        datos.tasaanual = element['TASAANUAL'] != undefined? Number(element['TASAANUAL'][0]): 0;
                        datos.plazo = element['PLAZO'] != undefined? Number(element['PLAZO'][0]): 0;
                        datos.tipocredito = element['TIPOCREDITO'] != undefined? element['TIPOCREDITO'][0]: '';
                        datos.garantia = element['GARANTIA'] != undefined? element['GARANTIA'][0]: '';
                        datos.cdgfid = element['CDGFID'] != undefined? element['CDGFID'][0]: '';
                        datos.cdgsup = element['CDGSUP'] != undefined? element['CDGSUP'][0]: '';
                        datos.fecsup = element['FECSUP'] != undefined? element['FECSUP'][0]: '';
                        datos.periodicidad = element['PERIODICIDAD'] != undefined? element['PERIODICIDAD'][0]: '';
                        datos.periodicidadcap = element['PERIODICIDADCAP'] != undefined? element['PERIODICIDADCAP'][0]: '';
                        datos.fproxpago = element['FPROXPAGO'] != undefined? element['FPROXPAGO'][0]: '';
                        datos.sdo_capital = element['SDO_CAPITAL'] != undefined? Number(element['SDO_CAPITAL'][0]): 0;
                        datos.sdo_interes = element['SDO_INTERES'] != undefined? Number(element['SDO_INTERES'][0]): 0;
                        datos.nomacred = element['NOMACRED'] != undefined? element['NOMACRED'][0]: '';
                        datos.nomasesor = element['NOMASESOR'] != undefined? element['NOMASESOR'][0]: '';
                        datos.denominacion = element['DENOMINACION'] != undefined? element['DENOMINACION'][0]: '';
                        datos.margenint = element['MARGENINT'] != undefined? Number(element['MARGENINT'][0]): 0;
                        datos.clave = element['CLAVE'] != undefined? element['CLAVE'][0]: '';
                        datos.alias = element['ALIAS'] != undefined? element['ALIAS'][0]: '';

                        this.lDatos.push(datos);
                    });
                    
                    if(this.lDatos.length > 0) {
                        this.dataSource = new MatTableDataSource<IPasivoActivo>(this.lDatos);
                        this.dataSource.paginator = this.paginator;
                        this.htmlConteo = this.lDatos.length;
                        setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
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

        this.htmlConteo = 0;
        this.vDatos = this._wsCatalogosService.inicializaPasivoActivo();
        this.lDatos = [];

        this.dataSource = new MatTableDataSource<IPasivoActivo>(this.lDatos);
        this.paginator.pageIndex = 0;
        this.dataSource.paginator = this.paginator;
    }

    pageChange(pageEvent: PageEvent){
        setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    selecciona(item: IPasivoActivo): void {
        this.vDatos = item;
    }

    scrollToIndex(): void {
        this.rows.changes.subscribe(a => a.forEach ((b: any, i: any) => {
            if(b.nativeElement.id == this.vDatos.codigo.toString()){
                b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
            }
        }));
    }

    verAcreditante(row:any){
        if (row === null || row === undefined) {
            Swal.fire('Seleccione un registro', '', 'warning');
            return;
        }

        let vSuplemento: ISuplemento = this._wsCatalogosService.inicializaSuplemento();
        vSuplemento.codigo_fideicomiso = row.cdgfid;
        vSuplemento.codigo_suplemento = row.cdgsup;

        const dialogRef = this._dialog.open(ModalAcreditantesComponent, {
            data: {suplemento: vSuplemento},
            width: '40%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }
}

