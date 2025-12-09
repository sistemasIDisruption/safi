import { Injectable } from '@angular/core';
import { IUsuario, IUsuarioRespuesta } from '../interfaces/usuario.interface';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { IEmpresaRespuesta } from '../interfaces/empresa.interface';

@Injectable()
export class UsuarioService{

    private url = environment.api_safi_login;
    private vUsuario?: IUsuario;
    private vUsuarioRespuesta?: IUsuarioRespuesta;
    private vUsuario$ = new BehaviorSubject<IUsuario>(this.inicializaUsuario());
    currentUsuario = this.vUsuario$.asObservable();

    constructor(private _http: HttpClient){
    }

    changeUsuario(pUsuario: IUsuario){
        this.vUsuario$.next(pUsuario);
    }

    usuarioAccion(id_usuario: number, operacion: number, pUsuario: IUsuario): Observable<IUsuarioRespuesta>{
        return this._http.post<IUsuarioRespuesta>(this.url + 'usuario/UsuarioAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, pUsuario);
    }
    
    usuarioConsulta(id_empresa: number, id_usuario: number, usuario: string, nombre: string, token: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'usuario/' + id_empresa + '/' + id_usuario + '/' + usuario + '/' + nombre + '/' + token + '/' + estatus);
    }
    inicializaUsuario(): IUsuario {
        this.vUsuario = {
            id_empresa: 1,
            id_usuario: 0,
            nombre_1: '',
            nombre_2: '',
            apellido_paterno: '',
            apellido_materno: '',
            nombre_completo: '',
            usuario: '',
            password: '',
            token: '',
            email: '',
            intento: 0,
            estatus: '',
            perfil: []
        }

        return this.vUsuario;
    }

    inicializaUsuarioRespuesta(): IUsuarioRespuesta{
    
        this.vUsuarioRespuesta = {
            respuesta: false,
            descripcion: '',
            usuario: [],
            uid: ''
        }

        return this.vUsuarioRespuesta;
    }
}