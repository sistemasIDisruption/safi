import * as Excel from 'exceljs';
import * as FileSaver from 'file-saver';
import Swal from 'sweetalert2';

import { Component, ElementRef, QueryList, OnInit, ViewChild, ViewChildren } from '@angular/core';

import { PerfilModalComponent } from './perfil.modal.component';

import { IUsuario } from 'src/app/interfaces/usuario.interface';
import { IPerfil } from 'src/app/interfaces/perfil.interface';

import { PerfilService } from 'src/app/services/perfil.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import { MatDialog } from '@angular/material/dialog';
import { MatRow, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';

@Component({
    selector: 'app-perfil',
    templateUrl:  './perfil.component.html',
    styleUrls: ['./perfil.component.scss']
})
export class PerfilComponent implements OnInit{

    vUsuario$: IUsuario;

    vPerfil: IPerfil;
    lPerfil: IPerfil[] = [];

    htmlIdPerfil: string = "";
    htmlDescripcion: string = "";

    htmlDisable: boolean;
    htmlDisableExcel: boolean;
    htmlConteo: number = 0;

    displayedColumns: string[] = ['id_perfil', 'descripcion', 'estatus'];
    dataSource = new MatTableDataSource<IPerfil>(this.lPerfil);

    @ViewChild('paginator') paginator!: MatPaginator;
    @ViewChildren(MatRow, {read: ElementRef}) rows!: QueryList<ElementRef<HTMLTableRowElement>>;
    @ViewChild('pagFocus', { read: ElementRef }) pagFocus!: ElementRef;
    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _perfilService: PerfilService,
                private _usuarioService: UsuarioService,
                private _dialog: MatDialog ){

      this.vPerfil = this._perfilService.inicializaPerfil();

      this.htmlDisable = false;
      this.htmlDisableExcel = false;

      this.vUsuario$ = this._usuarioService.inicializaUsuario();
      this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

      this.dataSource.paginator = this.paginator;
    }

    ngOnInit(): void {
      setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    abrirModal(operacion: number): void {
      if (operacion === 2) {
        if (this.vPerfil === null || this.vPerfil === undefined) {
          Swal.fire('Seleccione un perfil para editar', '', 'warning');
          return;
        }
      }

      const dialogRef = this._dialog.open(PerfilModalComponent, {
        data: {perfil: this.vPerfil, usuario: this.vUsuario$, operacion: operacion},
        width: '500px'
      })
      .afterClosed().subscribe((result: boolean) => {
        dialogRef.unsubscribe();
        if(result)
          this.buscar(2);
      });
    }

    //tipo 1 = busqueda nueva, tipo 2, busqueda de regreso de modal, tipo 3, busqueda regreso de eliminación
    buscar(tipo: number): void{
      document.getElementById("idPerfil")?.blur();
      document.getElementById("descripcion")?.blur();
      
      let idPerfil: number = 0;
      if(this.htmlIdPerfil != "")
        idPerfil = Number(this.htmlIdPerfil);

      let descripcion: string = '-';
      if(this.htmlDescripcion != '')
        descripcion = this.htmlDescripcion;

      this.htmlConteo = 0;
      this.htmlDisable = false;
      this.htmlDisableExcel = false;
      this.lPerfil = [];
      this.dataSource = new MatTableDataSource<IPerfil>(this.lPerfil);

      if(tipo == 1) {
        this.vPerfil = this._perfilService.inicializaPerfil();
        this.paginator.pageIndex = 0;
        this.dataSource.paginator = this.paginator;
      }
        
      Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
      })
      Swal.showLoading();

      this._perfilService.perfilConsulta(this.vUsuario$.id_empresa, idPerfil, descripcion, 'T').subscribe(data => {
          Swal.close();

          if(data.respuesta){
              
              this.lPerfil = data.empresa.perfil;
              this.dataSource = new MatTableDataSource<IPerfil>(this.lPerfil);
              this.dataSource.paginator = this.paginator;
              this.htmlConteo = this.lPerfil.length;
              setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));

              if(tipo > 1) {
                  const item = this.lPerfil.find(x => x.id_perfil === this.vPerfil.id_perfil);
                  
                  if(item != undefined)
                    this.vPerfil = item;

                  this.scrollToIndex();
                  this.htmlDisable = true;
              }

              if(this.lPerfil.length > 0)
                this.htmlDisableExcel = true;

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

    descargar(): void {
      const title = 'Perfiles';
      const header = ['ID', 'DESCRIPCION', 'ESTATUS'];
      
      const workbook = new Excel.Workbook();
      const worksheet = workbook.addWorksheet('Perfiles');
      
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
  
      for (const index of this.lPerfil) {
        const data = worksheet.addRow([
          index.id_perfil,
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
        FileSaver.saveAs(blob, 'Perfiles.xlsx');
      });
    }

    eliminar(): void {
      if (this.vPerfil === null || this.vPerfil === undefined) {
        Swal.fire('Seleccione el perfil a eliminar', '', 'warning');
        return;
      }
    
      Swal.fire({ 
        title: '¿Está seguro de eliminar el perfil?',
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
      
              this._perfilService.perfilAccion(this.vUsuario$.id_usuario, 3, this.vPerfil).subscribe(response => {
      
                  Swal.close();
      
                  if (response.respuesta) {
                      Swal.fire(response.descripcion, '', 'success');
                      this.buscar(3); 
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

    limpiar(): void {
      this.htmlConteo = 0;
      
      this.vPerfil = this._perfilService.inicializaPerfil();
      this.lPerfil = [];
      
      this.dataSource = new MatTableDataSource<IPerfil>(this.lPerfil);
      this.paginator.pageIndex = 0;
      this.dataSource.paginator = this.paginator;
  
      this.htmlDisable = false;
      this.htmlDisableExcel = false;
    }

    pageChange(pageEvent: PageEvent){
      setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }

    seleccionaPerfil(item: IPerfil): void {
      this.vPerfil = item;
      this.htmlDisable = true;
    }

    scrollToIndex(): void {
      this.rows.changes.subscribe(a => a.forEach ((b: any, i: any) => {
        if(b.nativeElement.id == this.vPerfil.id_perfil.toString()){
          b.nativeElement.scrollIntoView({block: 'center', behavior: 'smooth'});
        }
      }));
    }
}