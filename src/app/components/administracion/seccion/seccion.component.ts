import Swal from 'sweetalert2';
import * as Excel from 'exceljs';
import * as FileSaver from 'file-saver';

import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';

import { SeccionModalComponent } from './seccion.modal.component';
import { ModuloModalComponent } from './modulo.modal.component';

import { IUsuario } from 'src/app/interfaces/usuario.interface';
import { ISeccion } from 'src/app/interfaces/seccion.interface';
import { IModulo } from 'src/app/interfaces/modulo.interface';

import { UsuarioService } from 'src/app/services/usuario.service';
import { ModuloService } from 'src/app/services/modulo.service';
import { SeccionService } from 'src/app/services/seccion.service';
import { MatRow, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';

@Component({
    selector: 'app-seccion',
    templateUrl:  './seccion.component.html',
    styleUrls: ['./seccion.component.scss']
})
export class SeccionComponent implements OnInit{

    vUsuario$: IUsuario;

    vSeccion: ISeccion;
    lSeccion: ISeccion[] = [];
    
    vModulo: IModulo;
    lModulo: IModulo[] = [];
    
    htmlIdSeccion: string = "";
    htmlDescripcionSeccion: string = "";

    htmlIdModulo: string = "";
    htmlDescripcionModulo: string = "";

    htmlDisableSeccion: boolean;
    htmlDisableExcelSeccion: boolean;
    htmlConteoSeccion: number = 0;

    htmlDisableModulo: boolean;
    htmlDisableExcelModulo: boolean;
    htmlConteoModulo: number = 0;

    displayedColumnsSeccion: string[] = ['id_seccion', 'descripcion', 'estatus'];
    dataSourceSeccion = new MatTableDataSource<ISeccion>(this.lSeccion);
    
    displayedColumnsModulo: string[] = ['id_modulo', 'descripcion', 'estatus'];
    dataSourceModulo = new MatTableDataSource<IModulo>(this.lModulo);
    
    @ViewChild('paginatorSeccion') paginatorSeccion!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsSeccion!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusSeccion', { read: ElementRef }) pagFocusSeccion!: ElementRef;
    
    @ViewChild('paginatorModulo') paginatorModulo!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsModulo!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusModulo', { read: ElementRef }) pagFocusModulo!: ElementRef;
    
    @ViewChild('topElement') topElement!: ElementRef;
    
    constructor(private _seccionService: SeccionService,
                private _moduloService: ModuloService,
                private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        this.vSeccion = this._seccionService.inicializaSeccion();
        this.vModulo = this._moduloService.inicializaModulo();

        this.htmlDisableSeccion = false;
        this.htmlDisableExcelSeccion = false;

        this.htmlDisableModulo = false;
        this.htmlDisableExcelModulo = false;

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.dataSourceSeccion.paginator = this.paginatorSeccion;
        this.dataSourceModulo.paginator = this.paginatorModulo;
    }

    ngOnInit(): void {
      setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    abrirModalModulo(operacion: number): void {
      if (this.vSeccion === null || this.vSeccion === undefined) {
        Swal.fire('Seleccione una sección', '', 'warning');
        return;
      }

      if(this.vSeccion.id_seccion == 0){
        Swal.fire('Seleccione una sección', '', 'warning');
        return;
      }

      if (operacion === 2) {
        if (this.vModulo === null || this.vModulo === undefined) {
          Swal.fire('Seleccione un módulo para editar', '', 'warning');
          return;
        }
      }
  
      const dialogRef = this._dialog.open(ModuloModalComponent, {
        data: {seccion: this.vSeccion, modulo: this.vModulo, usuario: this.vUsuario$, operacion: operacion},
        width: '500px'
      })
      .afterClosed().subscribe((result: boolean) => {
        dialogRef.unsubscribe();
        if(result)
          this.buscarModulo(2);
      });
    }

    abrirModalSeccion(operacion: number): void {
      if (operacion === 2) {
          if (this.vSeccion === null || this.vSeccion === undefined) {
            Swal.fire('Seleccione una sección para editar', '', 'warning');
            return;
          }
        }

        const dialogRef = this._dialog.open(SeccionModalComponent, {
          data: {seccion: this.vSeccion, usuario: this.vUsuario$, operacion: operacion},
          width: '500px'
        })
        .afterClosed().subscribe((result: boolean) => {
          dialogRef.unsubscribe();
          if(result)
            this.buscarSeccion(2);
        });
    }

    //tipo 1 = busqueda nueva, tipo 2, busqueda de regreso de modal, tipo 3, busqueda regreso de eliminación
    buscarModulo(tipo: number): void{
      document.getElementById("idModulo")?.blur();
      document.getElementById("descripcionModulo")?.blur();

      if (this.vSeccion === null || this.vSeccion === undefined) {
        Swal.fire('Seleccione una sección', '', 'warning');
        return;
      }

      if(this.vSeccion.id_seccion == 0){
        Swal.fire('Seleccione una sección', '', 'warning');
        return;
      }

      let idModulo: number = 0;
      if(this.htmlIdModulo != "")
        idModulo = Number(this.htmlIdModulo);

      let descripcion: string = '-';
      if(this.htmlDescripcionModulo != '')
        descripcion = this.htmlDescripcionModulo;

      this.htmlConteoModulo = 0;
      this.htmlDisableModulo = false;
      this.htmlDisableExcelModulo = false;
      this.lModulo = [];
      this.dataSourceModulo = new MatTableDataSource<IModulo>(this.lModulo);

      if(tipo == 1){
        this.vModulo = this._moduloService.inicializaModulo();
        this.paginatorModulo.pageIndex = 0;
        this.dataSourceModulo.paginator = this.paginatorModulo;
      }

      Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
      })
      Swal.showLoading();

      this._moduloService.moduloConsulta(this.vUsuario$.id_empresa, this.vSeccion.id_seccion, idModulo, descripcion, 'T').subscribe(data => {
          Swal.close();

          if(data.respuesta){
              
              this.lModulo = data.empresa.seccion[0].modulo;
              this.dataSourceModulo = new MatTableDataSource<IModulo>(this.lModulo);
              this.dataSourceModulo.paginator = this.paginatorModulo;
              this.htmlConteoModulo = this.lModulo.length;
              setTimeout(() => this.pagFocusModulo.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));

              if(tipo > 1) {
                const item = this.lModulo.find(x => x.id_modulo === this.vModulo.id_modulo);
                  
                if(item != undefined)
                  this.vModulo = item;

                this.scrollToIndexModulo();
                this.htmlDisableModulo = true;
              }

              if(this.lModulo.length > 0)
                this.htmlDisableExcelModulo = true;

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

    //tipo 1 = busqueda nueva, tipo 2, busqueda de regreso de modal, tipo 3, busqueda regreso de eliminación
    buscarSeccion(tipo: number): void{
      document.getElementById("idSeccion")?.blur();
      document.getElementById("descripcionSeccion")?.blur();

      let idSeccion: number = 0;
      if(this.htmlIdSeccion != "")
        idSeccion = Number(this.htmlIdSeccion);

      let descripcion: string = '-';
      if(this.htmlDescripcionSeccion != "")
        descripcion = this.htmlDescripcionSeccion;

      this.htmlConteoSeccion = 0;
      this.htmlDisableSeccion = false;
      this.htmlDisableExcelSeccion = false;
      this.lSeccion = [];
      this.dataSourceSeccion = new MatTableDataSource<ISeccion>(this.lSeccion);

      if(tipo == 1){
        this.vSeccion = this._seccionService.inicializaSeccion();
        this.paginatorSeccion.pageIndex = 0;
        this.dataSourceSeccion.paginator = this.paginatorSeccion;

        this.limpiarModulo();
      }
      
      Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
      })
      Swal.showLoading();

      this._seccionService.seccionConsulta(this.vUsuario$.id_empresa, idSeccion, descripcion, 'T').subscribe(data => {
          Swal.close();

          if(data.respuesta){
              
              this.lSeccion = data.empresa.seccion;
              this.dataSourceSeccion = new MatTableDataSource<ISeccion>(this.lSeccion);
              this.dataSourceSeccion.paginator = this.paginatorSeccion;
              this.htmlConteoSeccion = this.lSeccion.length;
              setTimeout(() => this.pagFocusSeccion.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));

              if(tipo > 1) {
                const item = this.lSeccion.find(x => x.id_seccion === this.vSeccion.id_seccion);
                  
                if(item != undefined)
                  this.vSeccion = item;

                this.scrollToIndexSeccion();
                this.htmlDisableSeccion = true;
              }

              if(this.lSeccion.length > 0)
                this.htmlDisableExcelSeccion = true;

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

    descargarModulo(): void {
      const title = 'Modulos';
      const header = ['ID', 'DESCRIPCION', 'ESTATUS'];
      
      const workbook = new Excel.Workbook();
      const worksheet = workbook.addWorksheet('Modulos');
      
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
  
      for (const index of this.lModulo) {
        const data = worksheet.addRow([
          index.id_modulo,
          index.descripcion,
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
        FileSaver.saveAs(blob, 'Modulos.xlsx');
      });
    }

    descargarSeccion(): void {
        const title = 'Secciones';
        const header = ['ID', 'DESCRIPCION', 'ESTATUS'];
        
        const workbook = new Excel.Workbook();
        const worksheet = workbook.addWorksheet('Secciones');
        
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
    
        for (const index of this.lSeccion) {
          const data = worksheet.addRow([
            index.id_seccion,
            index.descripcion,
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
          FileSaver.saveAs(blob, 'Secciones.xlsx');
        });
    }

    eliminarModulo(): void {
      if (this.vModulo === null || this.vModulo === undefined) {
          Swal.fire('Seleccione el módulo a eliminar', '', 'warning');
          return;
        }
    
        Swal.fire({ 
          title: '¿Está seguro de eliminar el módulo?',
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
        
                this._moduloService.moduloAccion(this.vUsuario$.id_usuario, 3, this.vModulo).subscribe(response => {
        
                    Swal.close();
        
                    if (response.respuesta) {
                        Swal.fire(response.descripcion, '', 'success');
                        this.buscarModulo(3); 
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

    eliminarSeccion(): void {
      if (this.vSeccion === null || this.vSeccion === undefined) {
          Swal.fire('Seleccione la seccion a eliminar', '', 'warning');
          return;
        }
    
        Swal.fire({ 
          title: '¿Está seguro de eliminar la seccion?',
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
        
                this._seccionService.seccionAccion(this.vUsuario$.id_usuario, 3, this.vSeccion).subscribe(response => {
        
                    Swal.close();
        
                    if (response.respuesta) {
                        Swal.fire(response.descripcion, '', 'success');
                        this.buscarSeccion(3); 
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

    limpiarModulo(): void {
      this.htmlConteoModulo = 0;

      this.vModulo = this._moduloService.inicializaModulo();
      this.lModulo = [];
      this.dataSourceModulo = new MatTableDataSource<IModulo>(this.lModulo);
      this.paginatorModulo.pageIndex = 0;
      this.dataSourceModulo.paginator = this.paginatorModulo;

      this.htmlDisableModulo = false;
      this.htmlDisableExcelModulo = false;
    }

    limpiarSeccion(): void {
        this.limpiarModulo();

        this.htmlConteoSeccion = 0;
        
        this.vSeccion = this._seccionService.inicializaSeccion();
        this.lSeccion = [];
        
        this.dataSourceSeccion = new MatTableDataSource<ISeccion>(this.lSeccion);
        this.paginatorSeccion.pageIndex = 0;
        this.dataSourceSeccion.paginator = this.paginatorSeccion;

        this.htmlDisableSeccion = false;
        this.htmlDisableExcelSeccion = false;
    }

    pageChangeModulo(pageEvent: PageEvent){
      setTimeout(() => this.pagFocusModulo.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    pageChangeSeccion(pageEvent: PageEvent){
      setTimeout(() => this.pagFocusSeccion.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    seleccionaModulo(item: IModulo): void {
      this.vModulo = item;
      this.htmlDisableModulo = true;
    }

    seleccionaSeccion(item: ISeccion): void {
      this.vSeccion = item;
      this.htmlDisableSeccion = true;

      this.limpiarModulo();
    }

    scrollToIndexModulo(): void {
      this.rowsModulo.changes.subscribe(a => a.forEach ((b: any, i: any) => {
        if(b.nativeElement.id == this.vModulo.id_modulo.toString()){
          b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
        }
      }));
    }

    scrollToIndexSeccion(): void {
      this.rowsSeccion.changes.subscribe(a => a.forEach ((b: any, i: any) => {
        if(b.nativeElement.id == this.vSeccion.id_seccion.toString()){
          b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
        }
      }));
    }
}