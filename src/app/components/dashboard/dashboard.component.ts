import { Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { BreakpointObserver } from '@angular/cdk/layout';
import { LoginService } from 'src/app/services/login.service';
import { IEmpresa } from 'src/app/interfaces/empresa.interface';
import { EmpresaService } from 'src/app/services/empresa.service';
import { IModulo, IMenu, IMenuModulo } from 'src/app/interfaces/modulo.interface';
import { IPerfil } from '../../interfaces/perfil.interface';
import { ISeccion } from 'src/app/interfaces/seccion.interface';
import { ModuloService } from 'src/app/services/modulo.service';
import { Router } from '@angular/router';
import { IUsuario } from 'src/app/interfaces/usuario.interface';
import { UsuarioService } from 'src/app/services/usuario.service';
import Swal from 'sweetalert2';
import { BnNgIdleService } from 'bn-ng-idle';


@Component({
    selector: 'app-dashboard',
    templateUrl:  './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent{
    
    @ViewChild(MatSidenav)
    sidenav !: MatSidenav;

    panelOpenState: boolean = false;
    vLogin$: IEmpresa;
    vUsuario: IUsuario;
    lPerfil: IPerfil[] = [];
    lSeccion: ISeccion[]= [];
    lModulo: IModulo[]= [];
    lMenu: IMenu[] = [];
    vMenu: IMenu;
    lMenuModulo: IMenuModulo[] = [];
    vMenuModulo: IMenuModulo;  

    constructor(private _router: Router,
                private observer: BreakpointObserver, 
                private cd: ChangeDetectorRef, 
                private _empresaService: EmpresaService, 
                private _loginService: LoginService, 
                private _usuarioService: UsuarioService,
                private _moduloService: ModuloService,
                private bnIdle: BnNgIdleService){
                            
        this.vMenu = _moduloService.inicializaMenu();
        this.vMenuModulo = _moduloService.inicializaMenuModulo();
        this.vLogin$ = this._empresaService.inicializaEmpresa();
        this._loginService.currentLogin.subscribe(dLogin => this.vLogin$ = dLogin);
        this.vUsuario = this._usuarioService.inicializaUsuario();

        if(this.vLogin$.usuario[0] == undefined){
            this._router.navigate(['/login']);
        } else{
            this.vUsuario = this.vLogin$.usuario[0];
        }
        
        this._usuarioService.changeUsuario(this.vUsuario);

        for(const iPerfil of this.vLogin$.usuario[0].perfil){
            if(iPerfil != undefined){
                for(var iSeccion of iPerfil.seccion ){

                    if(iSeccion != undefined){

                        let indexSec = this.lMenu.findIndex(x => x.id_seccion === iSeccion.id_seccion);
    
                        if(indexSec < 0){
                            this.vMenu = _moduloService.inicializaMenu();
                            this.vMenu.id_seccion = iSeccion.id_seccion;
                            this.vMenu.seccion = iSeccion.descripcion;
                            this.vMenu.modulos = [];

                            let indice: number = 0;
                            for(var itemS of this.lMenu){
                                if(itemS.seccion < this.vMenu.seccion){
                                    indice++;
                                }
                            }

                            this.lMenu.splice(indice, 0, this.vMenu);
                        }

                        for(var iModulo of iSeccion.modulo ){
   
                            if(iModulo != undefined){

                                indexSec = this.lMenu.findIndex(x => x.id_seccion === iSeccion.id_seccion);
                                let indexMod = this.lMenu[indexSec].modulos.findIndex(x => x.id_modulo === iModulo.id_modulo);
    
                                if(indexMod < 0){
                                    
                                    this.vMenuModulo = _moduloService.inicializaMenuModulo();
                                    this.vMenuModulo.id_modulo = iModulo.id_modulo;
                                    this.vMenuModulo.modulo = iModulo.descripcion;
                                    this.vMenuModulo.url = iSeccion.descripcion.toLowerCase() + "/" + iModulo.descripcion.toLowerCase().replace(/ /g, "-");
                                    this.vMenuModulo.orden = iModulo.orden;

                                    let indice: number = 0;
                                    for(var itemM of this.lMenu[indexSec].modulos){
                                        if(itemM.orden < this.vMenuModulo.orden){
                                            indice++;
                                        }
                                    }

                                    this.lMenu[indexSec].modulos.splice(indice, 0, this.vMenuModulo);
                                }    
                            }           
                        }
                     }
                }
            }
        }

        if(this.lMenu.length > 0){
            const variable = this.lMenu.sort((a, b) => {
                if(a.seccion < b.seccion) { return - 1}
                if(a.seccion > b.seccion) { return 1}
                return 0;
            });
        }        
    }

    ngOnInit(): void {
        this.bnIdle.startWatching(900).subscribe((isTimedOut: boolean) => {
            if (isTimedOut) {
                Swal.fire('', 'Su sesión se cerro por inactividad', 'info');
                this.vLogin$ = this._empresaService.inicializaEmpresa();
                this._loginService.changeEmpresa(this.vLogin$);
                this.vUsuario = this._usuarioService.inicializaUsuario();
                this._usuarioService.changeUsuario(this.vUsuario);
                this._router.navigate(['/login']);
                this.bnIdle.stopTimer();
            }
        });
    }

    cerrar(){
        Swal.fire({ 
            title: '¿Está seguro de salir del sistema?',
            icon: 'question',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonText: 'Si, seguro!',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#DC3545',
            confirmButtonColor: '#28A745'
          }).then((result) => {
              if (result.value) {
              
                this.vLogin$ = this._empresaService.inicializaEmpresa();
                this._loginService.changeEmpresa(this.vLogin$);
                this.vUsuario = this._usuarioService.inicializaUsuario();
                this._usuarioService.changeUsuario(this.vUsuario);
                this._router.navigate(['/login']);
          
                Swal.close();
              }
          });
    }

    ngAfterViewInit(){
        this.observer.observe(['(max-width: 800px)']).subscribe(
            (resp :any) => {
                if(resp.matches){
                    this.sidenav.mode = 'over';
                    this.sidenav.close();
                } else {
                    this.sidenav.mode = 'side';
                    this.sidenav.open();
                }
            } 
        );

        this.cd.detectChanges();
    }
}