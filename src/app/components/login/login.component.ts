import { Component, signal } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IEmpresaRespuesta } from 'src/app/interfaces/empresa.interface';
import { IUsuario } from 'src/app/interfaces/usuario.interface';
import { EmpresaService } from 'src/app/services/empresa.service';
import { LoginService } from 'src/app/services/login.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-login',
    templateUrl:  './login.component.html',
    styleUrls: ['login.component.scss'],
})
export class LoginComponent{

    vEmpresaRespuesta: IEmpresaRespuesta;
    vFormGroup: UntypedFormGroup;
    vUsuario: IUsuario;

    index = signal(0);
    texto = signal([
        'Haz crecer tus posibilidades.',
        'Invierte en el futuro.',
        'Todo a un clic de distancia.'
    ]);

    constructor(private _loginService: LoginService,
        private _empresaService: EmpresaService,
        private _usuarioService: UsuarioService,
        private _router: Router){

        this.vEmpresaRespuesta = this._empresaService.inicializaEmpresaRespuesta();
        this.vFormGroup = this.crearFormGroup();
        this.vUsuario = this._usuarioService.inicializaUsuario();

        //this.login();
    }

    crearFormGroup() {
        return new UntypedFormGroup({
            usuario: new UntypedFormControl('', [Validators.required]),
            password: new UntypedFormControl('', [Validators.required])
        })
    }

    login(): void {
        //this.vUsuario.usuario = "SYSADM";
        //this.vUsuario.password = "1";

        if(this.validaLogin()){
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false,
            })
            Swal.showLoading();

            if(this.vUsuario != undefined){
                this._loginService.login(1, this.vUsuario.usuario, this.vUsuario.password).subscribe(dataUsuario =>{
                    Swal.close();
                    
                    if(dataUsuario.respuesta){
                        this._loginService.changeEmpresa(dataUsuario.empresa);
                        this._router.navigateByUrl('/dashboard/consultas/resumen-del-portafolio');
                    } else {
                        Swal.fire({
                            title: dataUsuario.descripcion,
                            showConfirmButton: true,
                            icon: 'warning',
                            footer: 'Folio: ' + dataUsuario.uid
                        });
                    }
                },
                (error) => {
                    console.error(error.error);

                    Swal.close();

                    Swal.fire({
                        title: 'Ocurrio un error en el proceso',
                        text: error.message,
                        showConfirmButton: false,
                        icon: 'error'
                    });
                })
            }
        }
    }

    passwordChangeHandler(event: any): void{
        this.vUsuario.password = event.target.value;
    }

    usuarioChangeHandler(event: any): void{
        this.vUsuario.usuario = event.target.value;
        this.vUsuario.email = event.target.value;
    }

    validaLogin(): boolean {
        if (this.vUsuario.usuario.toString() == '') {
            Swal.fire('Favor de capturar su usuario', '', 'warning');
            return false;
        }
        if (this.vUsuario.password === '') {
            Swal.fire('Favor de capturar su contraseña', '', 'warning');
            return false;
        }

        return true;
    }

    get usuario(){
        return this.vFormGroup.get('usuario');
    }
    get password(){
        return this.vFormGroup.get('password');
    }
}
