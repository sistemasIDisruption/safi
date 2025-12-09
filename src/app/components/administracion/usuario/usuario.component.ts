import Swal from 'sweetalert2';
import * as Excel from 'exceljs';
import * as FileSaver from 'file-saver';

import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { UsuarioModalComponent } from './usuario.modal.component';

import { UsuarioService } from 'src/app/services/usuario.service';
import { UsuarioPerfilService } from 'src/app/services/usuarioPerfil.service';

import { IUsuario } from 'src/app/interfaces/usuario.interface';
import { IPerfil } from 'src/app/interfaces/perfil.interface';
import { MatRow, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { PerfilService } from 'src/app/services/perfil.service';

@Component({
    selector: 'app-usuario',
    templateUrl:  './usuario.component.html',
    styleUrls: ['./usuario.component.scss']
})
export class UsuarioComponent implements OnInit{

    vUsuario$: IUsuario;

    vUsuario: IUsuario;
    lUsuario: IUsuario[] = [];

    vPerfil: IPerfil;
    lPerfil: IPerfil[] = [];

    htmlIdUsuario: string = "";
    htmlNombreUsuario: string = "";

    htmlDisableUsuario: boolean;
    htmlDisableExcelUsuario: boolean;
    htmlConteoUsuario: number = 0;

    htmlDisablePerfil: boolean;
    htmlDisableExcelPerfil: boolean;
    htmlConteoPerfil: number = 0;

    displayedColumnsUsuario: string[] = ['id_usuario', 'nombre', 'usuario', 'email', 'estatus'];
    dataSourceUsuario = new MatTableDataSource<IUsuario>(this.lUsuario);
    
    displayedColumnsPerfil: string[] = ['id_perfil', 'descripcion', 'estatus'];
    dataSourcePerfil = new MatTableDataSource<IPerfil>(this.lPerfil);

    @ViewChild('paginatorUsuario') paginatorUsuario!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsUsuario!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusUsuario', { read: ElementRef }) pagFocusUsuario!: ElementRef;
    
    @ViewChild('paginatorPerfil') paginatorPerfil!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rowsPerfil!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocusPerfil', { read: ElementRef }) pagFocusPerfil!: ElementRef;
    
    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _usuarioService: UsuarioService,
                private _perfilService: PerfilService,
                private _usuarioPerfilService: UsuarioPerfilService,
                private _dialog: MatDialog){

        this.vUsuario = this._usuarioService.inicializaUsuario();
        this.vPerfil = this._perfilService.inicializaPerfil();

        this.htmlDisableUsuario = false;
        this.htmlDisableExcelUsuario = false;

        this.htmlDisablePerfil = false;
        this.htmlDisableExcelPerfil = false;

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.dataSourceUsuario.paginator = this.paginatorUsuario;
        this.dataSourcePerfil.paginator = this.paginatorPerfil;
    }

    ngOnInit(): void {
      setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    abrirModalUsuario(operacion: number): void {
      if (operacion === 2) {
          if (this.vUsuario === null || this.vUsuario === undefined) {
            Swal.fire('Seleccione un usuario para editar', '', 'warning');
            return;
          }
        }
    
        const dialogRef = this._dialog.open(UsuarioModalComponent, {
          data: {usuario: this.vUsuario, usuarioLog: this.vUsuario$, operacion: operacion},
          width: '500px'
        })
        .afterClosed().subscribe((result: boolean) => {
          dialogRef.unsubscribe();
          if(result)
            this.buscarUsuario(2);
        });
    }

    //tipo 1 = busqueda nueva, tipo 2, busqueda de regreso de modal, tipo 3, busqueda regreso de eliminación
    buscarPerfil(tipo: number): void{
      if (this.vUsuario === null || this.vUsuario === undefined) {
        Swal.fire('Seleccione un usuario', '', 'warning');
        return;
      }

      if(this.vUsuario.id_usuario == 0){
        Swal.fire('Seleccione un usuario', '', 'warning');
        return;
      }

      this.htmlConteoPerfil = 0;
      this.htmlDisablePerfil = false;
      this.htmlDisableExcelPerfil = false;
      this.lPerfil = [];
      this.dataSourcePerfil = new MatTableDataSource<IPerfil>(this.lPerfil);

      if(tipo == 1){
        this.vPerfil = this._perfilService.inicializaPerfil();
        this.paginatorPerfil.pageIndex = 0;
        this.dataSourcePerfil.paginator = this.paginatorPerfil;
      }

      Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
      })
      Swal.showLoading();

      this._usuarioPerfilService.usuarioPerfilConsulta(this.vUsuario$.id_empresa, this.vUsuario.id_usuario, 0).subscribe(data => {
          Swal.close();

          if(data.respuesta){
              
              this.lPerfil = data.empresa.usuario[0].perfil;
              this.dataSourcePerfil = new MatTableDataSource<IPerfil>(this.lPerfil);
              this.dataSourcePerfil.paginator = this.paginatorPerfil;
              this.htmlConteoPerfil = this.lPerfil.length;
              setTimeout(() => this.pagFocusPerfil.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));

              if(tipo > 1) {
                const item = this.lPerfil.find(x => x.id_perfil === this.vPerfil.id_perfil);
                  
                if(item != undefined)
                  this.vPerfil = item;

                this.scrollToIndexPerfil();
                this.htmlDisablePerfil = true;
              }

              if(this.lPerfil.length > 0)
                this.htmlDisableExcelPerfil = true;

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
    buscarUsuario(tipo: number): void{
      document.getElementById("idUsuario")?.blur();
      document.getElementById("descripcionUsuario")?.blur();

      let idUsuario: number = 0;
      if(this.htmlIdUsuario != "")
        idUsuario = Number(this.htmlIdUsuario);

      let nombreUsuario: string = '-';
      if(this.htmlNombreUsuario != "")
        nombreUsuario = this.htmlNombreUsuario;

      this.htmlConteoUsuario = 0;
      this.htmlDisableUsuario = false;
      this.htmlDisableExcelUsuario = false;
      this.lUsuario = [];
      this.dataSourceUsuario = new MatTableDataSource<IUsuario>(this.lUsuario);

      if(tipo == 1){
        this.vUsuario = this._usuarioService.inicializaUsuario();
        this.paginatorUsuario.pageIndex = 0;
        this.dataSourceUsuario.paginator = this.paginatorUsuario;

        this.limpiarPerfil();
      }

      Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
      })
      Swal.showLoading();

      this._usuarioService.usuarioConsulta(this.vUsuario$.id_empresa, idUsuario, '-', nombreUsuario, '-', 'T').subscribe(data => {
          Swal.close();
          if(data.respuesta){
              
              this.lUsuario = data.empresa.usuario;
              this.dataSourceUsuario = new MatTableDataSource<IUsuario>(this.lUsuario);
              this.dataSourceUsuario.paginator = this.paginatorUsuario;
              this.htmlConteoUsuario = this.lUsuario.length;
              setTimeout(() => this.pagFocusUsuario.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));

              if(tipo > 1) {
                const item = this.lUsuario.find(x => x.id_usuario === this.vUsuario.id_usuario);
                  
                if(item != undefined)
                  this.vUsuario = item;

                this.scrollToIndexUsuario();
                this.htmlDisableUsuario = true;
              }

              if(this.lUsuario.length > 0)
                this.htmlDisableExcelUsuario = true;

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

    descargarUsuario(): void {
        const title = 'Usuarios';
        const header = ['ID', 'NOMBRE', 'USUARIO', 'EMAIL', 'ESTATUS'];
        
        const workbook = new Excel.Workbook();
        const worksheet = workbook.addWorksheet('Usuarios');
        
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
    
        for (const index of this.lUsuario) {
          const data = worksheet.addRow([
            index.id_usuario,
            index.nombre_completo,
            index.usuario,
            index.email,
            index.estatus
          ]);
          data.eachCell((cell) => {
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
          });
        }
        worksheet.getColumn(1).width = 10;
        worksheet.getColumn(2).width = 50;
        worksheet.getColumn(3).width = 15;
        worksheet.getColumn(4).width = 35;
        worksheet.getColumn(5).width = 15;
        worksheet.addRow([]);
    
        workbook.xlsx.writeBuffer().then((data) => {
          const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          FileSaver.saveAs(blob, 'Usuarios.xlsx');
        });
    }

    eliminarUsuario(): void {
        if (this.vUsuario === null || this.vUsuario === undefined) {
            Swal.fire('Seleccione el usuario a eliminar', '', 'warning');
            return;
          }
      
          Swal.fire({ 
            title: '¿Está seguro de eliminar el usuario?',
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

                  this.vUsuario.password = '';
                  this._usuarioService.usuarioAccion(this.vUsuario$.id_usuario, 3, this.vUsuario).subscribe(response => {
          
                      Swal.close();
          
                      if (response.respuesta) {
                          Swal.fire(response.descripcion, '', 'success');
                          this.buscarUsuario(3); 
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

    limpiarPerfil(): void {
      this.htmlConteoPerfil = 0;
      
      this.vPerfil = this._perfilService.inicializaPerfil();
      this.lPerfil = [];
      this.dataSourcePerfil = new MatTableDataSource<IPerfil>(this.lPerfil);
      this.paginatorPerfil.pageIndex = 0;
      this.dataSourcePerfil.paginator = this.paginatorPerfil;
  
      this.htmlDisablePerfil = false;
      this.htmlDisableExcelPerfil = false;
    }

    limpiarUsuario(): void {
        this.limpiarPerfil();

        this.htmlConteoUsuario = 0;
        
        this.vUsuario = this._usuarioService.inicializaUsuario();
        this.lUsuario = [];
        this.dataSourceUsuario = new MatTableDataSource<IUsuario>(this.lUsuario);
        this.paginatorUsuario.pageIndex = 0;
        this.dataSourceUsuario.paginator = this.paginatorUsuario;

        this.htmlDisableUsuario = false;
        this.htmlDisableExcelUsuario = false;
    }

    pageChangePerfil(pageEvent: PageEvent){
      setTimeout(() => this.pagFocusPerfil.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    pageChangeUsuario(pageEvent: PageEvent){
      setTimeout(() => this.pagFocusUsuario.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    seleccionaPerfil(item: IPerfil): void {
      this.vPerfil = item;
      this.htmlDisablePerfil = true;
    }

    seleccionaUsuario(item: IUsuario): void {
      this.vUsuario = item;
      this.htmlDisableUsuario = true;

      this.limpiarPerfil();
    }

    scrollToIndexPerfil(): void {
      this.rowsPerfil.changes.subscribe(a => a.forEach ((b: any, i: any) => {
        if(b.nativeElement.id == this.vPerfil.id_perfil.toString()){
          b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
        }
      }));
    }

    scrollToIndexUsuario(): void {
      this.rowsUsuario.changes.subscribe(a => a.forEach ((b: any, i: any) => {
        if(b.nativeElement.id == this.vUsuario.id_usuario.toString()){
          b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
        }
      }));
    }
}