import { Component } from "@angular/core";
import { UntypedFormControl, UntypedFormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { UsuarioService } from "src/app/services/usuario.service";
import { environment } from "src/environments/environment";
import Swal from "sweetalert2";

@Component({
    selector: 'app-password',
    templateUrl:  './password.component.html',
    styleUrls: ['password.component.scss']
})
export class PasswordComponent{

    vFormGroup: UntypedFormGroup;
    vUsuario: IUsuario;
    lUsuario: IUsuario;

    constructor(private _usuarioService: UsuarioService,
        private _router: Router){

        this.vFormGroup = this.crearFormGroup();
        this.vUsuario = this._usuarioService.inicializaUsuario();
        this.lUsuario = this._usuarioService.inicializaUsuario();
    }

    crearFormGroup() {
        return new UntypedFormGroup({
            usuario: new UntypedFormControl('', [Validators.required]),
        })
    }

    enviar(){
        this.lUsuario = this._usuarioService.inicializaUsuario();

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this._usuarioService.usuarioConsulta(environment.id_empresa, 0, this.vUsuario.usuario, '-', '-', 'T').subscribe(data => {
            if(data.respuesta){
                
                this.lUsuario = data.empresa.usuario[0];

                this._usuarioService.usuarioAccion(this.lUsuario.id_usuario, 5, this.lUsuario).subscribe(response => {
                    Swal.close();
                    if(response.respuesta){
                        Swal.fire('', 'Se envio la información para recuperar la contraseña al correo registrado', 'success');
                        this._router.navigate(['/login']);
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
}