import { Component } from "@angular/core";
import { UntypedFormControl, UntypedFormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { UsuarioService } from "src/app/services/usuario.service";
import { environment } from "src/environments/environment";
import Swal from "sweetalert2";

@Component({
    selector: 'app-password.nuevo',
    templateUrl:  './password.nuevo.component.html',
    styleUrls: ['password.nuevo.component.scss']
})
export class PasswordNuevoComponent{

    htmlToken: string = '';
    vUsuario: IUsuario;

    vFormGroup: UntypedFormGroup;

    clavePattern: any = /^(?=(?:.*\d){1})(?=(?:.*[A-Z]){1})\S{1,}$/;

    constructor(private _router: Router,
        private _activatedRoute: ActivatedRoute,
        private _usuarioService: UsuarioService){

        this.vUsuario = _usuarioService.inicializaUsuario();
        this.vFormGroup = this.crearFormGroup();

        this._activatedRoute.params.subscribe(params => {
            this.htmlToken = params['token'];
        });

        if(this.htmlToken.length === 0){
            this._router.navigate(['/login']);
        } else {
            this.buscarUsuario();
        }
    }

    buscarUsuario(): void{

        this.vUsuario = this._usuarioService.inicializaUsuario();

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this._usuarioService.usuarioConsulta(environment.id_empresa, 0, '-', '-', this.htmlToken, 'T').subscribe(data => {
            Swal.close();
            if(data.respuesta){
                this.vUsuario = data.empresa.usuario[0];
                this.vUsuario.password = '';
            } else {
                Swal.fire('', data.descripcion, 'warning');
                this._router.navigate(['/login']);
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

    crearFormGroup() {
        return new UntypedFormGroup({
            password: new UntypedFormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(15), Validators.pattern(this.clavePattern)])
        })
    }

    enviar(){
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this._usuarioService.usuarioAccion(this.vUsuario.id_usuario, 4, this.vUsuario).subscribe(response => {
            Swal.close();        

            if(response.respuesta){
                Swal.fire(response.descripcion, '', 'success').then( () => 
                {
                    this._router.navigate(['/login']);
                });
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

    get password(){
        return this.vFormGroup.get('password'); 
    }
}