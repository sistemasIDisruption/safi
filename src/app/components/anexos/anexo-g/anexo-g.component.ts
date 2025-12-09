import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { Helper } from "src/app/helpers/helper";
import { IAnexoG } from "src/app/interfaces/PHP/anexo.interface";
import { IAcreditante } from "src/app/interfaces/acreditante.interface";
import { IFinanciamiento } from "src/app/interfaces/financiamiento.interface";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { PhpAnexoService } from "src/app/services/PHP/anexo.service";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { AcreditanteService } from "src/app/services/acreditante.service";
import { FinanciamientoService } from "src/app/services/financiamiento.service";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";

@Component({
    selector: 'app-anexo-g',
    templateUrl:  './anexo-g.component.html',
    styleUrls: ['./anexo-g.component.scss']
})
export class AnexoGComponent implements OnInit{

    range = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    vUsuario$: IUsuario;

    vSuplemento: ISuplemento;
    lSuplemento: ISuplemento[] = [];

    vAcreditante: IAcreditante;
    lAcreditante: IAcreditante[] = [];

    vFinanciamiento: IFinanciamiento;
    lFinanciamiento: IFinanciamiento[] = [];

    vPdf: IAnexoG;
    
    htmlClave: string = '';
    htmlAlias: string = '';
    htmlInicio: Date;
    htmlFin: Date;

    htmlIdAcreditante: string = '';
    htmlNombreAcreditante: string = '';

    htmlIdFinanciamiento: string = '';
    htmlNombreTitular: string = '';

    htmlConteoSuplemento: number = 0;
    htmlConteoAcreditante: number = 0;
    htmlConteoFinanciamiento: number = 0;

    displayedColumnsSuplemento: string[] = ['clave', 'alias', 'fecha'];
    dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);

    displayedColumnsAcreditante: string[] = ['id_acreditante', 'nombre_completo', 'estatus'];
    dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);

    displayedColumnsFinanciamiento: string[] = ['id_financiamiento', 'nombre_completo', 'estatus'];
    dataSourceFinanciamiento = new MatTableDataSource<IFinanciamiento>(this.lFinanciamiento);

    @ViewChild('paginatorSuplemento') paginatorSuplemento!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsSuplemento!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusSuplemento', { read: ElementRef }) pagFocusSuplemento!: ElementRef;

    @ViewChild('paginatorAcreditante') paginatorAcreditante!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsAcreditante!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusAcreditante', { read: ElementRef }) pagFocusAcreditante!: ElementRef;
    
    @ViewChild('paginatorFinanciamiento') paginatorFinanciamiento!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsFinanciamiento!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusFinanciamiento', { read: ElementRef }) pagFocusFinanciamiento!: ElementRef;

    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _wsCatalogosService: Ws_CatalogosService,
                private _acreditanteService: AcreditanteService,
                private _financiamientoService: FinanciamientoService,
                private _phpAnexoService: PhpAnexoService,
                private _usuarioService: UsuarioService,){

        const today = new Date();
        this.htmlInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.htmlFin = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.vSuplemento = _wsCatalogosService.inicializaSuplemento();
        this.vAcreditante = _acreditanteService.inicializaAcreditante();
        this.vFinanciamiento = _financiamientoService.inicializaFinanciamiento();

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
        this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
        this.dataSourceFinanciamiento.paginator = this.paginatorFinanciamiento;

        this.vPdf = this._phpAnexoService.inicializaAnexoG();
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    //tipo 1 = busqueda nueva, tipo 2, busqueda de regreso de modal, tipo 3, busqueda regreso de eliminación
    buscarAcreditante(tipo:number){
        document.getElementById("idAcreditante")?.blur();
        document.getElementById("nombreAcreditante")?.blur();

        if (this.vSuplemento === null || this.vSuplemento === undefined) {
            Swal.fire('Seleccione un suplemento', '', 'warning');
            return;
          }
    
          if(this.vSuplemento.id_suplemento == 0){
            Swal.fire('Seleccione un suplemento', '', 'warning');
            return;
          }

        let idAcreditante: number = 0;
        if(this.htmlIdAcreditante != "")
            idAcreditante = Number(this.htmlIdAcreditante);

        let nombre: string = '-';
        if(this.htmlNombreAcreditante != '')
            nombre = this.htmlNombreAcreditante;

        this.htmlConteoAcreditante = 0;
        this.lAcreditante = [];
        this.dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);

        if(tipo == 1){
            this.vAcreditante = this._acreditanteService.inicializaAcreditante();
            this.paginatorAcreditante.pageIndex = 0;
            this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
        }

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
  
        this._acreditanteService.acreditanteConsulta(this.vUsuario$.id_empresa, idAcreditante, this.vSuplemento.id_suplemento, nombre, 'A').subscribe(data => {
            Swal.close();
  
            if(data.respuesta){
                this.lAcreditante = data.empresa.acreditante;
                this.dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);
                this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
                this.htmlConteoAcreditante = this.lAcreditante.length;
                setTimeout(() => this.pagFocusAcreditante.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
  
                if(tipo > 1) {
                  const item = this.lAcreditante.find(x => x.id_acreditante === this.vAcreditante.id_acreditante);
                    
                  if(item != undefined)
                    this.vAcreditante = item;
  
                  this.scrollToIndexAcreditante();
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

    buscarFinanciamiento(tipo:number){
        document.getElementById("idFinanciamiento")?.blur();
        document.getElementById("nombreTitular")?.blur();

        if (this.vAcreditante === null || this.vAcreditante === undefined) {
            Swal.fire('Seleccione un acreditante', '', 'warning');
            return;
          }
    
          if(this.vAcreditante.id_acreditante == 0){
            Swal.fire('Seleccione un acreditante', '', 'warning');
            return;
          }

        let idFinanciamiento: number = 0;
        if(this.htmlIdFinanciamiento != "")
            idFinanciamiento = Number(this.htmlIdFinanciamiento);

        let nombre: string = '-';
        if(this.htmlNombreTitular != '')
            nombre = this.htmlNombreTitular;

        this.htmlConteoFinanciamiento = 0;
        this.lFinanciamiento = [];
        this.dataSourceFinanciamiento = new MatTableDataSource<IFinanciamiento>(this.lFinanciamiento);

        if(tipo == 1){
            this.vFinanciamiento = this._financiamientoService.inicializaFinanciamiento();
            this.paginatorFinanciamiento.pageIndex = 0;
            this.dataSourceFinanciamiento.paginator = this.paginatorFinanciamiento;
        }

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
  
        this._financiamientoService.financiamientoConsulta(this.vUsuario$.id_empresa, this.vAcreditante.id_acreditante, idFinanciamiento, nombre, 'A').subscribe(data => {
            Swal.close();
            
            if(data.respuesta){
                this.lFinanciamiento = data.empresa.financiamiento;
                this.dataSourceFinanciamiento = new MatTableDataSource<IFinanciamiento>(this.lFinanciamiento);
                this.dataSourceFinanciamiento.paginator = this.paginatorFinanciamiento;
                this.htmlConteoFinanciamiento = this.lFinanciamiento.length;
                setTimeout(() => this.pagFocusFinanciamiento.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
  
                if(tipo > 1) {
                  const item = this.lFinanciamiento.find(x => x.id_financiamiento === this.vFinanciamiento.id_financiamiento);
                    
                  if(item != undefined)
                    this.vFinanciamiento = item;
  
                  this.scrollToIndexFinanciamiento();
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

        this.htmlConteoAcreditante = 0;
        this.lAcreditante = [];
        this.dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);
        this.vAcreditante = this._acreditanteService.inicializaAcreditante();
        this.paginatorAcreditante.pageIndex = 0;
        this.dataSourceAcreditante.paginator = this.paginatorAcreditante;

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

                    console.log('buscar suplemento', array);
                    

                    array.forEach(element => {
                        let suplemento: ISuplemento = this._wsCatalogosService.inicializaSuplemento();

                        suplemento.empresa = element['CDGEM'] != undefined? element['CDGEM'][0]: '';
                        suplemento.id_suplemento = element['SECUENCIA'] != undefined? Number(element['SECUENCIA'][0]): 0;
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

    generaAnexo(){
        if (this.vFinanciamiento === null || this.vFinanciamiento === undefined) {
            Swal.fire('Seleccione un financiamiento', '', 'warning');
            return;
        }
        if(this.vFinanciamiento.id_financiamiento == 0){
            Swal.fire('Seleccione un financiamiento', '', 'warning');
            return;
        }

        console.log('suplemento', this.vSuplemento);
        console.log('acreditante', this.vAcreditante);
        console.log('financiamiento', this.vFinanciamiento);

        this.vPdf = this._phpAnexoService.inicializaAnexoG();
        this.vPdf.clave = this.vSuplemento.clave; 
        this.vPdf.acreditante = this.vAcreditante.nombre_completo; 
        this.vPdf.documentos_origen = this.vFinanciamiento.documentos_origen;
        this.vPdf.nombre_completo = this.vFinanciamiento.nombre_completo;
        this.vPdf.moneda = this.vFinanciamiento.moneda.nombre;
        this.vPdf.monto_principal = this.vFinanciamiento.monto_principal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, '_').replace(/\./g, ',').replace(/_/g, '.');
        this.vPdf.tasa_interes_ordinaria = this.vFinanciamiento.tasa_interes_ordinaria.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, '_').replace(/\./g, ',').replace(/_/g, '.');;
        this.vPdf.tasa_interes_moratoria = this.vFinanciamiento.tasa_interes_moratoria.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, '_').replace(/\./g, ',').replace(/_/g, '.');;
        this.vPdf.periodicidad = this.vFinanciamiento.periodicidad.nombre;
        this.vPdf.fecha_pago_interes = this.vFinanciamiento.fecha_pago_interes;
        this.vPdf.amortizacion = this.vFinanciamiento.amortizacion.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, '_').replace(/\./g, ',').replace(/_/g, '.');;
        this.vPdf.amortizacion_voluntaria = this.vFinanciamiento.amortizacion_voluntaria.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, '_').replace(/\./g, ',').replace(/_/g, '.');;
        this.vPdf.fecha_vencimiento = this.vFinanciamiento.fecha_vencimiento;
        this.vPdf.comisiones = this.vFinanciamiento.comisiones;
        this.vPdf.otros = this.vFinanciamiento.otros;        

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this._phpAnexoService.phpAnexoG(this.vPdf).subscribe(resultado => {
                Swal.close();

                if(!resultado)
                Swal.fire({
                    title: '', 
                    text: 'Ocurrio un error al generar el documento.', 
                    icon: 'warning'});
            });
    }

    limpiarAcreditante(){
        this.limpiarFinanciamiento();

        this.htmlConteoAcreditante = 0;

        this.vAcreditante = this._acreditanteService.inicializaAcreditante();
        this.lAcreditante = [];
        this.dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);
        this.paginatorAcreditante.pageIndex = 0;
        this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
    }

    limpiarFinanciamiento(){
        this.htmlConteoFinanciamiento = 0;

        this.vFinanciamiento = this._financiamientoService.inicializaFinanciamiento();
        this.lFinanciamiento = [];
        this.dataSourceFinanciamiento = new MatTableDataSource<IFinanciamiento>(this.lFinanciamiento);
        this.paginatorFinanciamiento.pageIndex = 0;
        this.dataSourceFinanciamiento.paginator = this.paginatorFinanciamiento;
    }

    limpiarSuplemento(){
        this.limpiarAcreditante();

        this.range.reset();

        this.htmlConteoSuplemento = 0;
        this.vSuplemento = this._wsCatalogosService.inicializaSuplemento();
        this.lSuplemento = [];

        this.dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);
        this.paginatorSuplemento.pageIndex = 0;
        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
    }

    pageChangeAcreditante(pageEvent: PageEvent){
        setTimeout(() => this.pagFocusAcreditante.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }
    
    pageChangeFinanciamiento(pageEvent: PageEvent){
        setTimeout(() => this.pagFocusFinanciamiento.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    pageChangeSuplemento(pageEvent: PageEvent){
        setTimeout(() => this.pagFocusSuplemento.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    seleccionaAcreditante(item: IAcreditante): void {
        this.vAcreditante = item;
    }

    seleccionaFinanciamiento(item: IFinanciamiento): void {
        this.vFinanciamiento = item;
    }

    seleccionaSuplemento(item: ISuplemento): void {
        this.vSuplemento = item;
        this.limpiarAcreditante();
    }

    scrollToIndexAcreditante(): void {
        this.rowsAcreditante.changes.subscribe(a => a.forEach ((b: any, i: any) => {
            if(b.nativeElement.id == this.vAcreditante.id_acreditante.toString()){
                b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
            }
        }));
    }

    scrollToIndexFinanciamiento(): void {
        this.rowsFinanciamiento.changes.subscribe(a => a.forEach ((b: any, i: any) => {
            if(b.nativeElement.id == this.vFinanciamiento.id_financiamiento.toString()){
                b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
            }
        }));
    }

    scrollToIndexSuplemento(): void {
        this.rowsSuplemento.changes.subscribe(a => a.forEach ((b: any, i: any) => {
            if(b.nativeElement.id == this.vSuplemento.clave.toString()){
                b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
            }
        }));
    }
}