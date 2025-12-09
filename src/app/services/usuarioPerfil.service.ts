import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";
import { IUsuarioPerfil, IUsuarioPerfilRespuesta } from "../interfaces/usuarioPerfil.interface";

@Injectable()
export class UsuarioPerfilService{

    private vUsuarioPerfil?: IUsuarioPerfil;
    private vUsuarioPerfilRespuesta?: IUsuarioPerfilRespuesta;
    private url = environment.api_safi_login;

    constructor(private _http: HttpClient){

    }

    usuarioPerfilAccion(id_usuario: number, operacion: number, pUsuarioPerfil: IUsuarioPerfil): Observable<IUsuarioPerfilRespuesta>{
        return this._http.post<IUsuarioPerfilRespuesta>(this.url + 'usuarioPerfil/UsuarioPerfilAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, pUsuarioPerfil);
    }

    usuarioPerfilConsulta(id_empresa: number, id_usuario: number, id_perfil: number): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'usuarioPerfil/' + id_empresa + '/' + id_usuario + '/' + id_perfil);
    }
    
    inicializaUsuarioPerfil(): IUsuarioPerfil {
        this.vUsuarioPerfil = {
            id_empresa: 0,
            id_usuario: 0,
            id_perfil: []
        }

        return this.vUsuarioPerfil;
    }

    inicializaUsuarioPerfilRespuesta(): IUsuarioPerfilRespuesta{
    
        this.vUsuarioPerfilRespuesta = {
            respuesta: false,
            descripcion: '',
            usuarioPerfil: [],
            uid: ''
        }

        return this.vUsuarioPerfilRespuesta;
    }
}