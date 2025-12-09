import Swal from 'sweetalert2';
import * as Excel from 'exceljs';
import * as FileSaver from 'file-saver';

import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatRow, MatTableDataSource } from "@angular/material/table";
import { Helper } from "src/app/helpers/helper";
import { IAcreditante } from "src/app/interfaces/acreditante.interface";
import { IFinanciamiento } from "src/app/interfaces/financiamiento.interface";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { AcreditanteService } from "src/app/services/acreditante.service";
import { FinanciamientoService } from "src/app/services/financiamiento.service";
import { UsuarioService } from "src/app/services/usuario.service";
import { RegistroDeFinanciamientoModalComponent } from './registro-de-financiamiento.modal.component';


@Component({
    selector: 'app-registro-de-financiamiento',
    templateUrl:  './registro-de-financiamiento.component.html',
    styleUrls: ['./registro-de-financiamiento.component.scss']
})
export class RegistroDeFinanciamientoComponent implements OnInit{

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
    
    htmlClave: string = '';
    htmlAlias: string = '';
    htmlInicio: Date;
    htmlFin: Date;

    htmlDisableFinanciamiento: boolean;
    htmlDisableExcelFinanciamiento: boolean;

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
                private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        const today = new Date();
        this.htmlInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.htmlFin = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.vSuplemento = _wsCatalogosService.inicializaSuplemento();
        this.vAcreditante = _acreditanteService.inicializaAcreditante();
        this.vFinanciamiento = _financiamientoService.inicializaFinanciamiento();

        this.htmlDisableFinanciamiento = false;
        this.htmlDisableExcelFinanciamiento = false;
        
        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.dataSourceSuplemento.paginator = this.paginatorSuplemento;
        this.dataSourceAcreditante.paginator = this.paginatorAcreditante;
        this.dataSourceFinanciamiento.paginator = this.paginatorFinanciamiento;
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    abrirModalFinanciamiento(operacion: number): void {
        if (this.vAcreditante === null || this.vAcreditante === undefined) {
            Swal.fire('Seleccione un acreditante', '', 'warning');
            return;
        }
    
        if(this.vAcreditante.id_suplemento == 0){
            Swal.fire('Seleccione un acreditante', '', 'warning');
            return;
        }
    
        if (operacion === 2) {
            if (this.vFinanciamiento === null || this.vFinanciamiento === undefined) {
                Swal.fire('Seleccione un financiamiento para editar', '', 'warning');
                return;
            }
        }
      
        const dialogRef = this._dialog.open(RegistroDeFinanciamientoModalComponent, {
            data: {acreditante: this.vAcreditante, financiamiento: this.vFinanciamiento, usuario: this.vUsuario$, operacion: operacion},
            width: '100%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
            if(result)
              this.buscarFinanciamiento(2);
        });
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
        this.htmlDisableFinanciamiento = false;
        this.htmlDisableExcelFinanciamiento = false;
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
  
            console.log('buscarFinanciamiento', data);
            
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
                  this.htmlDisableFinanciamiento = true;
                }

                if(this.lFinanciamiento.length > 0)
                  this.htmlDisableExcelFinanciamiento = true;
  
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

    descargarFinanciamiento(): void {
        const title = 'Financiamiento';
        const header = ['ID', 'TITULAR', 'ESTATUS'];
        
        const workbook = new Excel.Workbook();
        const worksheet = workbook.addWorksheet('Financiamientos');
        
        const titleRow = worksheet.addRow([title]);
        titleRow.font = { name: 'Calibri', family: 4, size: 16, bold: true };
        
        worksheet.addRow([]);
        
        const headerRow = worksheet.addRow(header);
    
        headerRow.eachCell((cell) => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B387A' }, bgColor: { argb: 'FF0000FF' } };
          cell.font = { name: 'Calibri', family: 4, size: 11, bold: true, color: { argb: '00FFFFFF' } };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        });
    
        for (const index of this.lFinanciamiento) {
          const data = worksheet.addRow([
            index.id_financiamiento,
            index.nombre_completo,
            index.estatus
          ]);
          data.eachCell((cell) => {
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
          });
        }
        worksheet.getColumn(1).width = 10;
        worksheet.getColumn(2).width = 30;
        worksheet.getColumn(3).width = 15;
        worksheet.addRow([]);
    
        workbook.xlsx.writeBuffer().then((data) => {
          const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          FileSaver.saveAs(blob, 'Financiamientos.xlsx');
        });
    }

    eliminarFinanciamiento(): void {
        if (this.vFinanciamiento === null || this.vFinanciamiento === undefined) {
            Swal.fire('Seleccione el financiamiento a eliminar', '', 'warning');
            return;
          }
      
          Swal.fire({ 
            title: '¿Está seguro de eliminar el financiamiento?',
            icon: 'question',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonText: 'Si, seguro!',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#DC3545',
            confirmButtonColor: '#28A745'
          }).then((result) => {
              if (result.value) {
              
                  Swal.fire({
                      title: 'Procesando información',
                      allowEscapeKey: false,
                      allowOutsideClick: false,
                    })
                    Swal.showLoading();
          
                  this._financiamientoService.financiamientoAccion(this.vUsuario$.id_usuario, 3, this.vFinanciamiento).subscribe(response => {
          
                      Swal.close();
          
                      if (response.respuesta) {
                          Swal.fire(response.descripcion, '', 'success');
                          this.buscarFinanciamiento(3); 
                      } else {
                          Swal.fire({
                            title: '', 
                            text: response.descripcion, 
                            icon: 'warning',
                            footer: 'Folio: ' + response.uid});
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

        this.htmlDisableFinanciamiento = false;
        this.htmlDisableExcelFinanciamiento = false;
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
        this.htmlDisableFinanciamiento = true;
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