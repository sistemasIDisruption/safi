import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { Helper } from "src/app/helpers/helper";
import { ICreditoSubyacente } from "src/app/interfaces/SOAP/creditoSubyacente.interface";
import { IAcreditante } from "src/app/interfaces/acreditante.interface";
import { IFinanciamiento } from "src/app/interfaces/financiamiento.interface";
import { ISuplemento, ISuplementoCredito, ISuplementoDesglose } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { AcreditanteService } from "src/app/services/acreditante.service";
import { FinanciamientoService } from "src/app/services/financiamiento.service";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";

@Component({
    selector: 'app-suplementos',
    templateUrl:  './suplementos.component.html',
    styleUrls: ['./suplementos.component.scss']
})
export class SuplementosComponent implements OnInit{

    range = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    vUsuario$: IUsuario;

    vSuplemento: ISuplemento;
    lSuplemento: ISuplemento[] = [];
    lAcreditante: IAcreditante[] = [];
    lFinanciamiento: IFinanciamiento[] = [];
    vCreditoSubyacente: ICreditoSubyacente;
    
    htmlClave: string = '';
    htmlAlias: string = '';
    htmlInicio: Date;
    htmlFin: Date;

    htmlConteoSuplemento: number = 0;

    htmlDisableInformacion: boolean;

    displayedColumnsSuplemento: string[] = ['clave', 'alias', 'fecha'];
    dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);

    // displayedColumnsSuplementoCredito: string[] = ['acreditado', 'importe', 'saldo', 'agente_dom', 'legal_dom'];
    // dataSourceSuplementoCredito = new MatTableDataSource<ISuplementoCredito>(this.lSuplementoCredito);

    // displayedColumnsSuplementoDesglose: string[] = ['documentos', 'titular', 'denominacion', 'monto', 'tasa_ordinaria', 'tasa_moratoria', 'periodicidad', 
    // 'fecha_pago', 'amortizacion', 'amortizacion_anticipada', 'fecha_vencimiento', 'comisiones', 'otro'];
    // dataSourceSuplementoDesglose = new MatTableDataSource<ISuplementoDesglose>(this.lSuplementoDesglose);

    @ViewChild('paginatorSuplemento') paginatorSuplemento!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsSuplemento!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusSuplemento', { read: ElementRef }) pagFocusSuplemento!: ElementRef;

    // @ViewChild('paginatorSuplementoCredito') paginatorSuplementoCredito!: MatPaginator;
    // @ViewChildren(MatRow, {read: ElementRef}) rowsSuplementoCredito!: QueryList<ElementRef<HTMLTableRowElement>>;
    // @ViewChild('pagFocusSuplementoCredito', { read: ElementRef }) pagFocusSuplementoCredito!: ElementRef;
    
    // @ViewChild('paginatorSuplementoDesglose') paginatorSuplementoDesglose!: MatPaginator;
    // @ViewChildren(MatRow, {read: ElementRef}) rowsSuplementoDesglose!: QueryList<ElementRef<HTMLTableRowElement>>;
    // @ViewChild('pagFocusSuplementoDesglose', { read: ElementRef }) pagFocusSuplementoDesglose!: ElementRef;

    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _wsCatalogosService: Ws_CatalogosService,
                private _acreditanteService: AcreditanteService,
                private _financiamientoService: FinanciamientoService,
                private _usuarioService: UsuarioService,){

        const today = new Date();
        this.htmlInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.htmlFin = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        
        this.vSuplemento = _wsCatalogosService.inicializaSuplemento();
        this.vCreditoSubyacente = _wsCatalogosService.inicializaCreditoSubyacente();

        this.htmlDisableInformacion = false;

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    buscarInformacion(){

        if (this.vSuplemento === null || this.vSuplemento === undefined) {
            Swal.fire('Seleccione un suplemento', '', 'warning');
            return;
        }
    
        if(this.vSuplemento.id_suplemento == 0){
            Swal.fire('Seleccione un suplemento', '', 'warning');
            return;
        }

        this.htmlDisableInformacion = true;

        console.log(this.vSuplemento);
        
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
  
        this._acreditanteService.acreditanteConsulta(this.vUsuario$.id_empresa, 0, this.vSuplemento.id_suplemento, '-', 'A').subscribe(data => {
            Swal.close();
  
            if(data.respuesta){
                this.lAcreditante = data.empresa.acreditante;
                
                if(this.lAcreditante.length > 0){
                    this._financiamientoService.financiamientoConsulta(this.vUsuario$.id_empresa, this.lAcreditante[0].id_acreditante, 0, '-', 'A').subscribe(data => {                                      
                        if(data.respuesta){
                            this.lFinanciamiento = data.empresa.financiamiento;
                        } else {
                            Swal.fire('', data.descripcion, 'warning');
                        }

                        let operacion: number = 46;
                        let parametros: string[] = [];
                        parametros[0] = this.vSuplemento.codigo_suplemento; //suplemento
                        parametros[1] = this.vSuplemento.codigo_fideicomiso; //fideicomiso

                        this._wsCatalogosService.infoRegistro(operacion, parametros).subscribe(resultado => {
                            Swal.close();
                            if(resultado != "") {
                                let table = resultado['NewDataSet'];
                                if(table != ""){
                                    let array: [] = table['Table'];

                                    console.log('array', array);

                                    array.forEach(element => {
                                        this.vCreditoSubyacente = this._wsCatalogosService.inicializaCreditoSubyacente();

                                        this.vCreditoSubyacente.empresa = element['CDGEM'] != undefined? element['CDGEM'][0]: '';
                                        this.vCreditoSubyacente.codigo = element['CODIGO'] != undefined? element['CODIGO'][0]: '';
                                        this.vCreditoSubyacente.codigo_fideicomiso = element['CDGFID'] != undefined? element['CDGFID'][0]: '';
                                        this.vCreditoSubyacente.clave = element['CLAVE'] != undefined? element['CLAVE'][0]: '';
                                        this.vCreditoSubyacente.alias = element['ALIAS'] != undefined? element['ALIAS'][0]: '';
                                        this.vCreditoSubyacente.secuencia = element['SECUENCIA'] != undefined? element['SECUENCIA'][0]: '';
                                        this.vCreditoSubyacente.cantidad = element['CANTENTRE'] != undefined? element['CANTENTRE'][0]: 0;
                                        this.vCreditoSubyacente.saldo_capital = element['SDO_CAPITAL'] != undefined? element['SDO_CAPITAL'][0]: 0;
                                        this.vCreditoSubyacente.nombre_acreditado = element['NOMACRED'] != undefined? element['NOMACRED'][0]: '';

                                        let valor = element['FECHA'] != undefined? element['FECHA'][0]  : '';
                                        
                                        if(valor != '')
                                            this.vCreditoSubyacente.fecha = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                                        else
                                            this.vCreditoSubyacente.fecha = '';

                                        valor = element['FECSUP'] != undefined? element['FECSUP'][0]  : '';
                                        
                                        if(valor != '')
                                            this.vCreditoSubyacente.fecha_suplemento = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                                        else
                                            this.vCreditoSubyacente.fecha_suplemento = '';

                                        valor = element['INICIO'] != undefined? element['INICIO'][0]  : '';
                                        
                                        if(valor != '')
                                            //this.vCreditoSubyacente.inicio = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                                            this.vCreditoSubyacente.inicio = valor;
                                        else
                                            this.vCreditoSubyacente.inicio = '';

                                        valor = element['FIN'] != undefined? element['FIN'][0]  : '';
                                    
                                        if(valor != '')
                                            //this.vCreditoSubyacente.fin = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                                            this.vCreditoSubyacente.fin = valor;
                                        else
                                            this.vCreditoSubyacente.fin = '';

                                        valor = element['FPROXPAGO'] != undefined? element['FPROXPAGO'][0]  : '';
                                
                                        if(valor != '')
                                            //this.vCreditoSubyacente.fecha_proximo_pago = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                                            this.vCreditoSubyacente.fecha_proximo_pago = valor;
                                        else
                                            this.vCreditoSubyacente.fecha_proximo_pago = '';
                                    });

                                    console.log('CREDITO SUBYACENTE', this.vCreditoSubyacente);
                                    
                                } else {
                                    Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
                                }
                            } else {
                                Swal.fire('', 'No se encontro información relacionada a los criterios de búsqueda', 'warning');
                            }
                        });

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
  
            } else {
                Swal.fire('', data.descripcion, 'warning');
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

    buscarSuplemento(tipo: number){
        document.getElementById("clave")?.blur();
        document.getElementById("alias")?.blur();
        document.getElementById("acreditado")?.blur();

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

                    console.log('array', array);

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

    limpiarSuplemento(){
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

    regresar(): void{
        this.htmlDisableInformacion = false;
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
}