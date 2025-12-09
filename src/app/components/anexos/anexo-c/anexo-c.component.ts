import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { Helper } from "src/app/helpers/helper";
import { IAnexoC } from "src/app/interfaces/PHP/anexo.interface";
import { IAcreditante } from "src/app/interfaces/acreditante.interface";
import { IColonia } from "src/app/interfaces/pais.interface";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { PhpAnexoService } from "src/app/services/PHP/anexo.service";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { AcreditanteService } from "src/app/services/acreditante.service";
import { PaisService } from "src/app/services/pais.service";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";

@Component({
    selector: 'app-anexo-c',
    templateUrl:  './anexo-c.component.html',
    styleUrls: ['./anexo-c.component.scss']
})
export class AnexoCComponent implements OnInit{

    range = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    vUsuario$: IUsuario;

    vSuplemento: ISuplemento;
    lSuplemento: ISuplemento[] = [];

    vAcreditante: IAcreditante;
    lAcreditante: IAcreditante[] = [];

    vPdf: IAnexoC;
    lColonia: IColonia[] = [];

    htmlClave: string = '';
    htmlAlias: string = '';
    htmlInicio: Date;
    htmlFin: Date;

    htmlIdAcreditante: string = '';
    htmlNombreAcreditante: string = '';

    htmlConteoSuplemento: number = 0;
    htmlConteoAcreditante: number = 0;

    displayedColumnsSuplemento: string[] = ['clave', 'alias', 'fecha'];
    dataSourceSuplemento = new MatTableDataSource<ISuplemento>(this.lSuplemento);

    displayedColumnsAcreditante: string[] = ['id_acreditante', 'nombre_completo', 'estatus'];
    dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);

    @ViewChild('paginatorSuplemento') paginatorSuplemento!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsSuplemento!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusSuplemento', { read: ElementRef }) pagFocusSuplemento!: ElementRef;

    @ViewChild('paginatorAcreditante') paginatorAcreditante!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsAcreditante!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusAcreditante', { read: ElementRef }) pagFocusAcreditante!: ElementRef;
    
    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _wsCatalogosService: Ws_CatalogosService,
                private _acreditanteService: AcreditanteService,
                private _usuarioService: UsuarioService,
                private _phpAnexoService: PhpAnexoService,
                private _paisService: PaisService){

        const today = new Date();
        this.htmlInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.htmlFin = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.vSuplemento = _wsCatalogosService.inicializaSuplemento();
        this.vAcreditante = _acreditanteService.inicializaAcreditante();

        this.vPdf = this._phpAnexoService.inicializaAnexoC();
        
        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
        this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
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
        if (this.vAcreditante === null || this.vAcreditante === undefined) {
            Swal.fire('Seleccione un acreditante', '', 'warning');
            return;
        }
        if(this.vAcreditante.id_acreditante == 0){
            Swal.fire('Seleccione un acreditante', '', 'warning');
            return;
        }
        if(this.vAcreditante.domicilio.length == 0){
            Swal.fire('Proporcione un domicilio para el acreditante', '', 'warning');
            return;
        }
        if(this.vAcreditante.contacto.length == 0){
            Swal.fire('Proporcione un contacto para el acreditante', '', 'warning');
            return;
        }
        if(this.vAcreditante.cuenta.length == 0){
            Swal.fire('Proporcione una cuenta para el acreditante', '', 'warning');
            return;
        }
        if(this.vAcreditante.representante.length == 0){
            Swal.fire('Proporcione un representante para el acreditante', '', 'warning');
            return;
        }
        
        this.vPdf = this._phpAnexoService.inicializaAnexoC();
        this.vPdf.nombre_completo = 'Nombre: ' + this.vAcreditante.nombre_completo;
        this.vPdf.tipo_acreditante = 'Tipo: ' + this.vAcreditante.tipo_acreditante.nombre;

        this.vPdf.domicilio = '';
        this.vPdf.cuenta = '';
        this.vPdf.representante = '';

        for (const item of this.vAcreditante.contacto){
            this.vPdf.contacto += 'Nombre: ';
            this.vPdf.contacto += item.nombre_completo + ', Teléfono: ';
            this.vPdf.contacto += item.telefono_1 + ', Email: ';
            this.vPdf.contacto += item.email_1;
        }

        for (const item of this.vAcreditante.cuenta){
            this.vPdf.cuenta += 'Beneficiario: ';
            this.vPdf.cuenta += item.beneficiario + ', Banco: ';
            this.vPdf.cuenta += item.banco.nombre + ', Cuenta: ';
            this.vPdf.cuenta += item.cuenta_bancaria + ', Clabe: ';
            this.vPdf.cuenta += item.clabe + ', Numero: ';
            this.vPdf.cuenta += item.numero_cuenta;
        }

        for (const item of this.vAcreditante.representante){
            this.vPdf.representante += 'Nombre: ';
            this.vPdf.representante += item.nombre_completo;
        }

        for (const item of this.vAcreditante.domicilio){

            this._paisService.coloniaConsulta(item.colonia.id_pais, item.colonia.id_entidad, item.colonia.id_municipio, item.colonia.id_localidad, item.colonia.id_colonia, '-', '-').subscribe(dataColonia => {
                
                if(dataColonia.respuesta){
                    
                    this.vPdf.domicilio += 'Entidad: ';
                    this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].nombre + ', Municipio: ';
                    this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].nombre + ', Localidad: ';
                    this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].nombre + ', Colonia: ';
                    this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia[0].nombre + ', Código Postal: ';
                    this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia[0].codigo_postal + ', Calle: ';
                    this.vPdf.domicilio += item.calle + ', No. exterior: ';
                    this.vPdf.domicilio += item.no_exterior + ', No. interior: ';
                    this.vPdf.domicilio += item.no_interior + ', ';

                } else {
                    Swal.fire('', 'No se encontraron datos en el catalogo de colonias registradas', 'warning');
                    return;
                }
            }, 
            (error) => {
                console.error(error.error);
                Swal.fire({ 
                    title: 'Ocurrio un error en el proceso', 
                    text: error.error,
                    showConfirmButton: false,
                    icon: 'error'
                });
                return;
            });
        }

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        setTimeout( () => { 
            this._phpAnexoService.phpAnexoC(this.vPdf).subscribe(resultado => {
                Swal.close();

                if(!resultado)
                Swal.fire({
                    title: '', 
                    text: 'Ocurrio un error al generar el documento.', 
                    icon: 'warning'});
            });
        }, 2000);
    }

    cargaDomicilioPDF(): Promise<void>{
        return new Promise<void>((resolve) => {
            if(this.vAcreditante.domicilio.length > 0){

                this.vPdf.domicilio = '';

                for (const item of this.vAcreditante.domicilio){
                    console.log('item', item);

                    this._paisService.coloniaConsulta(item.colonia.id_pais, item.colonia.id_entidad, item.colonia.id_municipio, item.colonia.id_localidad, item.colonia.id_colonia, '-', '-').subscribe(dataColonia => {

                        console.log('dataColonia', dataColonia);
                        
                        if(dataColonia.respuesta){
                            
                            this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].nombre + ', ';
                            this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].nombre + ', ';
                            this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].nombre + ', ';
                            this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia[0].nombre + ', ';
                            this.vPdf.domicilio += dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia[0].codigo_postal + ', ';
                            this.vPdf.domicilio += item.calle + ', ';
                            this.vPdf.domicilio += item.no_exterior + ', ';
                            this.vPdf.domicilio += item.no_interior + ', ';

                            console.log('vpdf.doimicilio', this.vPdf.domicilio);

                        } else {
                            Swal.fire('', 'No se encontraron datos en el catalogo de colonias registradas', 'warning');
                            return;
                        }
                    }, 
                    (error) => {
                        console.error(error.error);
                        Swal.fire({ 
                            title: 'Ocurrio un error en el proceso', 
                            text: error.error,
                            showConfirmButton: false,
                            icon: 'error'
                        });
                        return;
                    });
                }
            }

            resolve();
        }); 
    }

    limpiarAcreditante(){
        this.htmlConteoAcreditante = 0;

        this.vAcreditante = this._acreditanteService.inicializaAcreditante();
        this.lAcreditante = [];
        this.dataSourceAcreditante = new MatTableDataSource<IAcreditante>(this.lAcreditante);
        this.paginatorAcreditante.pageIndex = 0;
        this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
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

    pageChangeSuplemento(pageEvent: PageEvent){
        setTimeout(() => this.pagFocusSuplemento.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    seleccionaAcreditante(item: IAcreditante): void {
        this.vAcreditante = item;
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

    scrollToIndexSuplemento(): void {
        this.rowsSuplemento.changes.subscribe(a => a.forEach ((b: any, i: any) => {
            if(b.nativeElement.id == this.vSuplemento.clave.toString()){
                b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
            }
        }));
    }
}