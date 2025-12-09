import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";
import { IPerfilModulo, IPerfilModuloRespuesta } from "../interfaces/perfilModulo.interface";

@Injectable()
export class PerfilModuloService{

    private vPerfilModulo?: IPerfilModulo;
    private vPerfilModuloRespuesta?: IPerfilModuloRespuesta;
    private url = environment.api_safi_login;

    constructor(private _http: HttpClient){

    }

    perfilModuloAccion(id_usuario: number, operacion: number, perfilModulo: IPerfilModulo): Observable<IPerfilModuloRespuesta>{
        return this._http.post<IPerfilModuloRespuesta>(this.url + 'perfilModulo/PerfilModuloAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, perfilModulo);
    }

    perfilModuloConsulta(id_empresa: number, id_perfil: number, id_seccion: number, id_modulo: number): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'perfilModulo/' + id_empresa + '/' + id_perfil + '/' + id_seccion + "/" + id_modulo);
    }
    
    inicializaPerfilModulo(): IPerfilModulo {
        this.vPerfilModulo = {
            id_empresa: 0,
            id_perfil: 0,
            id_modulo: []
        }

        return this.vPerfilModulo;
    }

    inicializaPerfilModuloRespuesta(): IPerfilModuloRespuesta{
    
        this.vPerfilModuloRespuesta = {
            respuesta: false,
            descripcion: '',
            perfilModulo: [],
            uid: ''
        }

        return this.vPerfilModuloRespuesta;
    }
}