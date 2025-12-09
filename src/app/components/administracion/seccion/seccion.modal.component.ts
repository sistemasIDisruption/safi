import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment';

import { Component, OnInit, Inject } from '@angular/core';

import { ISeccion } from 'src/app/interfaces/seccion.interface';
import { IUsuario } from 'src/app/interfaces/usuario.interface';

import { SeccionService } from 'src/app/services/seccion.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

interface IData {
    seccion: ISeccion,
    operacion: number,
    usuario: IUsuario
}

@Component({
    selector: 'app-seccion-modal',
    templateUrl:  './seccion.modal.component.html',
    styleUrls: ['./seccion.modal.component.scss']
})
export class SeccionModalComponent implements OnInit{

    htmlTitulo: string = '';
    htmlDisabled: boolean;

    vFormGroup: UntypedFormGroup;

    vSeccion: ISeccion;
    vListaEstatus = ['ACTIVO', 'INACTIVO'];

    constructor(public _dialogRef: MatDialogRef<SeccionModalComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private formBuilder: UntypedFormBuilder,
                private _seccionService: SeccionService){
    
        this._dialogRef.disableClose = true;

        this.vSeccion = this._seccionService.inicializaSeccion();
        
        this.htmlDisabled = false;

        this.vFormGroup = this.formBuilder.group({
            id_seccionFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            descripcionFC: new UntypedFormControl('', [Validators.required]),
            estatusFC: new UntypedFormControl('')
        });
    }

    ngOnInit(): void {
        this.htmlTitulo = 'NUEVA SECCIÓN';
        
        this.vSeccion.id_empresa = environment.id_empresa;
        this.vSeccion.id_seccion = 0;
        this.vSeccion.descripcion = '';
        this.vSeccion.estatus = 'ACTIVO';

        if(this._data.operacion === 2){
            this.htmlTitulo = 'EDITAR SECCIÓN';

            this.vSeccion.id_empresa = environment.id_empresa;
            this.vSeccion.id_seccion = this._data.seccion.id_seccion;
            this.vSeccion.descripcion = this._data.seccion.descripcion;
            this.vSeccion.estatus = this._data.seccion.estatus;  
            
            this.htmlDisabled = true;
        }
    }

    cancelar(): void{
        this._dialogRef.close(false);
    }

    enviar(): void {
        if(this.valida()){

            if(this.vSeccion.estatus === 'ACTIVO') { this.vSeccion.estatus = 'A'; } else { this.vSeccion.estatus = 'I'; }

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._seccionService.seccionAccion(this._data.usuario.id_usuario, this._data.operacion, this.vSeccion).subscribe(response => {
                Swal.close();    
                if (response.respuesta) {
                    Swal.fire(response.descripcion, '', 'success').then( () => { this._dialogRef.close(true); });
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
    }

    valida(): boolean {
        if(this.vSeccion.descripcion == ''){
            Swal.fire('Favor de capturar la descripción', '', 'warning');
            return false;
        }

        return true;
    }
}