import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment';

import { Component, OnInit, Inject } from '@angular/core';

import { IModulo } from 'src/app/interfaces/modulo.interface';
import { ISeccion } from 'src/app/interfaces/seccion.interface';
import { IUsuario } from 'src/app/interfaces/usuario.interface';

import { ModuloService } from 'src/app/services/modulo.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

interface IData {
    seccion: ISeccion,
    modulo: IModulo,
    operacion: number,
    usuario: IUsuario
}

@Component({
    selector: 'app-modulo-modal',
    templateUrl:  './modulo.modal.component.html',
    styleUrls: ['./modulo.modal.component.scss']
})
export class ModuloModalComponent implements OnInit{

    htmlTitulo: string = '';
    htmlDisabled: boolean;
    
    vFormGroup: UntypedFormGroup;

    vModulo: IModulo;
    vListaEstatus = ['ACTIVO', 'INACTIVO'];

    constructor(public _dialogRef: MatDialogRef<ModuloModalComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private formBuilder: UntypedFormBuilder,
                private _moduloService: ModuloService){

        this._dialogRef.disableClose = true;

        this.vModulo = this._moduloService.inicializaModulo();

        this.htmlDisabled = false;

        this.vFormGroup = this.formBuilder.group({
            id_seccionFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            descripcionSeccionFC: new UntypedFormControl({value: '', disabled:true}, [Validators.required]),
            id_moduloFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            descripcionModuloFC: new UntypedFormControl('', [Validators.required]),
            estatusFC: new UntypedFormControl(''),
            ordenModuloFC: new UntypedFormControl({value: 0, disabled: false}, [Validators.required]),
        });
    }

    ngOnInit(): void {
        this.htmlTitulo = 'NUEVO MÓDULO';

        this.vModulo.id_empresa = environment.id_empresa;
        this.vModulo.id_seccion = this._data.seccion.id_seccion;
        this.vModulo.id_modulo = 0;
        this.vModulo.descripcion = '';
        this.vModulo.estatus = 'ACTIVO';
        this.vModulo.orden = 0;

        if(this._data.operacion === 2){
            this.htmlTitulo = 'EDITAR MÓDULO';

            this.vModulo.id_empresa = environment.id_empresa;
            this.vModulo.id_seccion = this._data.seccion.id_seccion;
            this.vModulo.id_modulo = this._data.modulo.id_modulo;
            this.vModulo.descripcion = this._data.modulo.descripcion;
            this.vModulo.estatus = this._data.modulo.estatus;
            this.vModulo.orden = this._data.modulo.orden;
            
            this.htmlDisabled = true;
        }
    }

    cancelar(): void{
        this._dialogRef.close(false);
    }

    enviar(): void {
        if(this.valida()){

            if(this.vModulo.estatus === 'ACTIVO') { this.vModulo.estatus = 'A'; } else { this.vModulo.estatus = 'I'; }

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._moduloService.moduloAccion(this._data.usuario.id_usuario, this._data.operacion, this.vModulo).subscribe(response => {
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
        if(this.vModulo.descripcion == ''){
            Swal.fire('Favor de capturar la descripción', '', 'warning');
            return false;
        }

        if(this.vModulo.orden.toString() == ''){
            Swal.fire('Favor de capturar el orden', '', 'warning');
            return false;
        }

        return true;
    }
}