import Swal from 'sweetalert2';

import { environment } from 'src/environments/environment';
import { Component, Inject, OnInit } from '@angular/core';
import { NestedTreeControl } from '@angular/cdk/tree';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { IModulo, IModuloRespuesta } from 'src/app/interfaces/modulo.interface';
import { IPerfil } from 'src/app/interfaces/perfil.interface';
import { IPerfilModulo } from 'src/app/interfaces/perfilModulo.interface';
import { ISeccion } from 'src/app/interfaces/seccion.interface';
import { IUsuario } from 'src/app/interfaces/usuario.interface';

import { ModuloService } from 'src/app/services/modulo.service';
import { PerfilService } from 'src/app/services/perfil.service';
import { PerfilModuloService } from 'src/app/services/perfilModulo.service';
import { SeccionService } from 'src/app/services/seccion.service';

interface IData {
    perfil: IPerfil,
    operacion: number,
    usuario: IUsuario
}

interface CourseNode {
    id: number;
    name: string;
    check: boolean;
    children: CourseNode[];
}

let TREE_DATA: CourseNode[] = [];

@Component({
    selector: 'app-perfil-modal',
    templateUrl:  './perfil.modal.component.html',
    styleUrls: ['./perfil.modal.component.scss']
})
export class PerfilModalComponent implements OnInit{

    htmlTitulo: string = '';
    htmlDisabled: boolean;

    vPerfil: IPerfil;
    lPerfilModulo: IPerfilModulo;

    vListaEstatus = ['ACTIVO', 'INACTIVO'];

    nestedDataSource = new MatTreeNestedDataSource<CourseNode>();
    nestedTreeControl = new NestedTreeControl<CourseNode>(node => node.children);

    lSeccion: ISeccion[] = [];

    constructor(public _dialogRef: MatDialogRef<PerfilModalComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private _perfilService: PerfilService,
                private _seccionService: SeccionService,
                private _moduloService: ModuloService,
                private _perfilModuloService: PerfilModuloService){

        this._dialogRef.disableClose = true;
        
        this.vPerfil = this._perfilService.inicializaPerfil();
        this.lPerfilModulo = this._perfilModuloService.inicializaPerfilModulo();

        this.htmlDisabled = false;
    }

    ngOnInit(): void {
        this.htmlTitulo = 'NUEVO PERFIL';
        
        this.vPerfil.id_empresa = environment.id_empresa;
        this.vPerfil.id_perfil = 0;
        this.vPerfil.descripcion = '';
        this.vPerfil.estatus = 'ACTIVO';

        if(this._data.operacion === 2){
            this.htmlTitulo = 'EDITAR PERFIL';

            this.vPerfil.id_empresa = environment.id_empresa;
            this.vPerfil.id_perfil = this._data.perfil.id_perfil;
            this.vPerfil.descripcion = this._data.perfil.descripcion;
            this.vPerfil.estatus = this._data.perfil.estatus;  
            
            this.htmlDisabled = true;
        }

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        
        this._moduloService.moduloConsulta(this._data.usuario.id_empresa, 0, 0, '-', 'A').subscribe(data => {         
              
            if(data.respuesta){
                
                this.lSeccion = data.empresa.seccion;
                    
                TREE_DATA = [];
                let treeItem: CourseNode;
                let treeItemChildren: CourseNode;
                let index = 0;

                for(var iSeccion of this.lSeccion){
                    treeItem = this.inicializaCourseNode();
                    treeItem.id = iSeccion.id_seccion;
                    treeItem.name = iSeccion.descripcion;

                    for(var iModulo of this.lSeccion[index].modulo){
                        treeItemChildren = this.inicializaCourseNode();
                        treeItemChildren.id = iModulo.id_modulo;
                        treeItemChildren.name = iModulo.descripcion;

                        let indice: number = 0;
                        for(var itemC of treeItem.children){
                            if(itemC.name < treeItemChildren.name){
                                indice++;
                            }
                        }

                        treeItem.children?.splice(indice, 0, treeItemChildren);
                    }

                    let indice: number = 0;
                    for(var item of TREE_DATA){
                        if(item.name < treeItem.name){
                            indice++;
                        }
                    }

                    TREE_DATA.splice(indice, 0, treeItem);
                    index++;
                }

                this.nestedDataSource.data = TREE_DATA;

                if(this._data.operacion === 2){
                    this._perfilModuloService.perfilModuloConsulta(this._data.usuario.id_empresa, this._data.perfil.id_perfil, 0, 0).subscribe(data => {                        
                        Swal.close();
            
                        if(data.respuesta){
                            let lSeccion = data.empresa.perfil[0].seccion;
                            let vModulo: IModulo;
                            let lModulo: IModuloRespuesta;

                            lModulo = this._moduloService.inicializaModuloRespuesta();

                            for(var iSeccion of lSeccion){
                                for(var iModulo of iSeccion.modulo){
                                    vModulo = this._moduloService.inicializaModulo();
                                    vModulo.id_empresa = iModulo.id_empresa;
                                    vModulo.id_seccion = iSeccion.id_seccion;
                                    vModulo.id_modulo = iModulo.id_modulo;
                                    vModulo.descripcion = iModulo.descripcion;
                                    vModulo.estatus = iModulo.estatus;

                                    lModulo.modulo.push(vModulo);
                                }
                            }

                            for(var itemSeccion of TREE_DATA){

                                itemSeccion.check = false;
                    
                                for(var itemModulo of itemSeccion.children){
                                    if(lModulo.modulo.some(x => x.id_modulo == itemModulo.id)){
                                        itemModulo.check = true;
                                    }
                    
                                    if(itemModulo.check)
                                        itemSeccion.check = true;
                                }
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
                } else {
                    Swal.close();
                }
            } else {
                Swal.close();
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

    cancelar(): void{
        this._dialogRef.close(false);
    }

    checkSeccionChangeHandler(event: any, node: CourseNode){
        for(var iSeccion of TREE_DATA){
            if(iSeccion.id == node.id){
                iSeccion.check = event.checked;

                for(var iModulo of iSeccion.children){
                    iModulo.check = event.checked;
                }
            }
        }
    }

    checkModuloChangeHandler(event: any, node: CourseNode){

        for(var iSeccion of TREE_DATA){

            iSeccion.check = false;

            for(var iModulo of iSeccion.children){
                if(iModulo.id == node.id){
                    node.check = event.checked;
                }

                if(iModulo.check)
                    iSeccion.check = true;
            }
        }
    }

    hasNestedChild(index: number, node: CourseNode){
        if(node?.children != undefined)
            return node?.children?.length > 0;
        else
            return null;
    }

    inicializaCourseNode(): CourseNode{
        let vCourseNode: CourseNode;

        vCourseNode = {
            id: 0,
            name: '',
            check: false,
            children: []
        }

        return vCourseNode;
    }

    enviar(): void {
        if(this.valida()){

            if(this.vPerfil.estatus === 'ACTIVO') { this.vPerfil.estatus = 'A'; } else { this.vPerfil.estatus = 'I'; }

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._perfilService.perfilAccion(this._data.usuario.id_usuario, this._data.operacion, this.vPerfil).subscribe(response => {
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
        if(this.vPerfil.descripcion == ''){
            Swal.fire('Favor de capturar la descripción', '', 'warning');
            return false;
        }

        this.vPerfil.seccion = [];
       
        let vSeccion: ISeccion;
        let vModulo: IModulo;
        
        for(var iSeccion of TREE_DATA){
            if(iSeccion.check){
                vSeccion = this._seccionService.inicializaSeccion();
                vSeccion.id_empresa = this.vPerfil.id_empresa;
                vSeccion.id_seccion = iSeccion.id;
                vSeccion.descripcion = iSeccion.name;

                for(var iModulo of iSeccion.children){
                    if(iModulo.check){
                        vModulo = this._moduloService.inicializaModulo();
                        vModulo.id_empresa = this.vPerfil.id_empresa;
                        vModulo.id_seccion = iSeccion.id;
                        vModulo.id_modulo = iModulo.id;
                        vModulo.descripcion = iModulo.name;
                        vSeccion.modulo.push(vModulo);
                    }
                }

                this.vPerfil.seccion.push(vSeccion);
            }
        }

        if(this.vPerfil.seccion.length == 0){
            Swal.fire('Favor de asignar al menos un módulo', '', 'warning');
            return false;
        }

        return true;
    }
}