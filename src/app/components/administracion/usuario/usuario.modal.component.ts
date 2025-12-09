import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment';
import { Component, Inject, OnInit } from '@angular/core';
import {CdkDragDrop, moveItemInArray, transferArrayItem} from '@angular/cdk/drag-drop'; 

import { PerfilService } from 'src/app/services/perfil.service';
import { PerfilModuloService } from 'src/app/services/perfilModulo.service';
import { UsuarioService } from 'src/app/services/usuario.service';

import { IUsuario } from 'src/app/interfaces/usuario.interface';
import { IPerfil } from 'src/app/interfaces/perfil.interface';
import { UsuarioPerfilService } from 'src/app/services/usuarioPerfil.service';
import { IUsuarioPerfil } from 'src/app/interfaces/usuarioPerfil.interface';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, FormGroupDirective, NgForm, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

interface IData {
    usuario: IUsuario,
    operacion: number,
    usuarioLog: IUsuario
}

@Component({
    selector: 'app-usuario-modal',
    templateUrl:  './usuario.modal.component.html',
    styleUrls: ['./usuario.modal.component.scss']
})
export class UsuarioModalComponent implements OnInit{

    htmlTitulo: string = '';
    htmlDisabled: boolean;

    vFormGroup: UntypedFormGroup;

    vUsuario: IUsuario;
    vListaEstatus = ['ACTIVO', 'INACTIVO'];

    lPerfil: IPerfil[];
    lPerfilAsignado: IPerfil[];
    lPerfilModulo: IPerfil[];
    vUsuarioPerfil: IUsuarioPerfil;

    constructor(public _dialogRef: MatDialogRef<UsuarioModalComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private formBuilder: UntypedFormBuilder,
                private _usuarioService: UsuarioService,
                private _perfilService: PerfilService,
                private _usuarioPerfilService: UsuarioPerfilService,
                private _perfilModuloService: PerfilModuloService){

        this._dialogRef.disableClose = true;

        this.vUsuario = this._usuarioService.inicializaUsuario();

        this.htmlDisabled = false;

        this.lPerfil = [];
        this.lPerfilAsignado = [];
        this.lPerfilModulo = [];
        this.vUsuarioPerfil = this._usuarioPerfilService.inicializaUsuarioPerfil();

        this.vFormGroup = this.formBuilder.group({
            id_usuarioFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            nombre_1FC: new UntypedFormControl('', [Validators.required]),
            nombre_2FC: new UntypedFormControl(''),
            apellido_paternoFC: new UntypedFormControl('', [Validators.required]),
            apellido_maternoFC: new UntypedFormControl(''),
            usuarioFC: new UntypedFormControl('', [Validators.required]),
            emailFC: new UntypedFormControl('', [Validators.required, Validators.email]),
            intentoFC: new UntypedFormControl('', [Validators.required]),
            estatusFC: new UntypedFormControl('')
        });
    }

    drop(event: CdkDragDrop<IPerfil[]>) {
        if (event.previousContainer === event.container) {
          moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
          transferArrayItem(
            event.previousContainer.data,
            event.container.data,
            event.previousIndex,
            event.currentIndex,
          );
        }
      }

    ngOnInit(): void {
        this.htmlTitulo = 'NUEVO USUARIO';
        
        this.vUsuario.id_empresa = environment.id_empresa;
        this.vUsuario.id_usuario = 0;
        this.vUsuario.nombre_1 = '';
        this.vUsuario.nombre_2 = '';
        this.vUsuario.apellido_paterno = '';
        this.vUsuario.apellido_materno = '';
        this.vUsuario.usuario = '';
        this.vUsuario.password = '';
        this.vUsuario.email = '';
        this.vUsuario.intento = 0;
        this.vUsuario.estatus = 'ACTIVO';

        if(this._data.operacion === 2){
            this.htmlTitulo = 'EDITAR USUARIO';

            this.vUsuario.id_empresa = environment.id_empresa;
            this.vUsuario.id_usuario = this._data.usuario.id_usuario;
            this.vUsuario.nombre_1 = this._data.usuario.nombre_1;
            this.vUsuario.nombre_2 = this._data.usuario.nombre_2;
            this.vUsuario.apellido_paterno = this._data.usuario.apellido_paterno;
            this.vUsuario.apellido_materno = this._data.usuario.apellido_materno;
            this.vUsuario.usuario = this._data.usuario.usuario;
            this.vUsuario.password = '';
            this.vUsuario.email = this._data.usuario.email;
            this.vUsuario.intento = this._data.usuario.intento;
            this.vUsuario.estatus = this._data.usuario.estatus;  
            
            this.htmlDisabled = true;
        }

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this.lPerfilModulo = [];
        this._perfilModuloService.perfilModuloConsulta(this._data.usuarioLog.id_empresa, 0, 0, 0).subscribe(dataPerfilModulo => {
            Swal.close();
            
            if(dataPerfilModulo.respuesta){
                this.lPerfilModulo = dataPerfilModulo.empresa.perfil;

                this._perfilService.perfilConsulta(this._data.usuarioLog.id_empresa, 0, '-', 'T').subscribe(dataPerfil => {
                    if(dataPerfil.respuesta){
                        
                        this.lPerfil = dataPerfil.empresa.perfil.sort((a, b) => (a['descripcion'] > b['descripcion']) ? 1 : -1);
                        
                        if(this.lPerfil.length > 0){

                            if(this.vUsuario.id_usuario > 0){
                                this._usuarioPerfilService.usuarioPerfilConsulta(this._data.usuarioLog.id_empresa, this.vUsuario.id_usuario, 0).subscribe(dataUsuarioPerfil => {
                                    if(dataUsuarioPerfil.respuesta) {
                                        this.lPerfilAsignado = dataUsuarioPerfil.empresa.usuario[0].perfil.sort((a, b) => (a['descripcion'] > b['descripcion']) ? 1 : -1);

                                        if(this.lPerfilAsignado.length > 0){
                                            for(var item of this.lPerfilAsignado){
                                                if(this.lPerfil.some(x => x.id_perfil == item.id_perfil)) {
                                                    let index = this.lPerfil.findIndex(x => x.id_perfil == item.id_perfil);
                                                    this.lPerfil.splice(index, 1);
                                                }
                                            }
                                        }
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
                            } else {
                                Swal.close();
                                this.lPerfilAsignado = [];
                            }
                        } else {
                            Swal.close();
                            Swal.fire('', 'No se encontraron perfiles registrados', 'warning');
                        }
        
                    } else {
                        Swal.close();
                        Swal.fire('', dataPerfil.descripcion, 'warning');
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
            } else {
                Swal.close();
                Swal.fire('', 'No se encontraron perfiles registrados', 'warning');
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
        });
    }

    cancelar(): void{
        this._dialogRef.close(false);
    }

    enviar(): void {
        if(this.valida()){

            if(this.vUsuario.estatus === 'ACTIVO') { this.vUsuario.estatus = 'A'; } else { this.vUsuario.estatus = 'I'; }
            this.vUsuario.password = '';

            this.vUsuario.perfil = [];
            let perfil: IPerfil;
            for(var item of this.vUsuarioPerfil.id_perfil){
                perfil = this._perfilService.inicializaPerfil();

                perfil.id_perfil = item;
                this.vUsuario.perfil.push(perfil);
            }

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();
            
            this._usuarioService.usuarioAccion(this._data.usuarioLog.id_usuario, this._data.operacion, this.vUsuario).subscribe(response => {
                Swal.close();
                if(response.respuesta){
                    Swal.fire(response.descripcion, '', 'success').then( () => { this._dialogRef.close(true); });
                } else {
                    Swal.close();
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
        let bandera: boolean = true;

        if(this.vUsuario.nombre_1 == ''){
            Swal.fire('Favor de capturar el primer nombre', '', 'warning');
            return false;
        }

        if(this.vUsuario.apellido_paterno == ''){
            Swal.fire('Favor de capturar el apellido paterno', '', 'warning');
            return false;
        }

        if(this.vUsuario.usuario == ''){
            Swal.fire('Favor de capturar el usuario', '', 'warning');
            return false;
        }

        if(this.vUsuario.email == ''){
            Swal.fire('Favor de capturar el email', '', 'warning');
            return false;
        }

        if(this.vUsuario.email == ''){
            Swal.fire('Favor de capturar el intento', '', 'warning');
            return false;
        }

        if(this.vUsuario.estatus == undefined){
            Swal.fire('Favor de seleccionar el estatus', '', 'warning');
                return false;
        } else {
            if(this.vUsuario.estatus == ''){
                Swal.fire('Favor de seleccionar el estatus', '', 'warning');
                return false;
            }
        }

        if(this.lPerfilAsignado.length == 0){
            Swal.fire('Favor de asignar un perfil', '', 'warning');
            return false;
        } else {
            if(this.lPerfilModulo.length > 0){
                this.vUsuarioPerfil = this._usuarioPerfilService.inicializaUsuarioPerfil();
                this.vUsuarioPerfil.id_empresa = this._data.usuarioLog.id_empresa;
                this.vUsuarioPerfil.id_usuario = this.vUsuario.id_usuario;
    
                for(var item of this.lPerfilAsignado){                    
                    let index = this.lPerfilModulo.findIndex(x => x.id_perfil == item.id_perfil);
                    if(index < 0 ){
                        Swal.fire('', 'Favor de registrar módulos al perfil ' + item.descripcion + ' antes de asignarlo a un usuario', 'warning');            
                        bandera = false;
                        break;
                    }
                    else {
                        this.vUsuarioPerfil.id_perfil.push(item.id_perfil);
                    }
                }  
            } else {
                Swal.fire('No se encontraron registros de módulos en los perfiles seleccionados', '', 'warning');
                bandera = false;
            }            
        }
        return bandera;
    }
}