import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { IPerfil, IPerfilRespuesta } from "../interfaces/perfil.interface";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";

@Injectable()
export class PerfilService{

    private vPerfil?: IPerfil;
    private vPerfilRespuesta?: IPerfilRespuesta;
    private url = environment.api_safi_login;

    constructor(private _http: HttpClient){

    }

    perfilAccion(id_usuario: number, operacion: number, perfil: IPerfil): Observable<IPerfilRespuesta>{
        return this._http.post<IPerfilRespuesta>(this.url + 'perfil/PerfilAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, perfil);
    }

    perfilConsulta(id_empresa: number, id_perfil: number, descripcion: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'perfil/' + id_empresa + '/' + id_perfil + '/' + descripcion + '/' + estatus);
    }
    
    inicializaPerfil(): IPerfil {
        this.vPerfil = {
            id_empresa: 0,
            id_perfil: 0,
            descripcion: '',
            estatus: '',
            seccion: [],
        }

        return this.vPerfil;
    }

    inicializaPerfilRespuesta(): IPerfilRespuesta{
    
        this.vPerfilRespuesta = {
            respuesta: false,
            descripcion: '',
            perfil: [],
            uid: ''
        }

        return this.vPerfilRespuesta;
    }
}