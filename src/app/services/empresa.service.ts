import { Injectable } from "@angular/core";
import { IEmpresa, IEmpresaRespuesta, IEmpresasRespuesta } from '../interfaces/empresa.interface';
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

@Injectable()
export class EmpresaService{

    private vEmpresa?: IEmpresa;
    private vEmpresaRespuesta?: IEmpresaRespuesta;
    private url = environment.api_safi_login;

    constructor(private _http: HttpClient){

    }

    empresaLista(descripcion: string, estatus: string): Observable<IEmpresasRespuesta>{
        return this._http.get<IEmpresasRespuesta>(this.url + 'empresa/' + descripcion + '/' + estatus);
    }

    inicializaEmpresa(): IEmpresa {
        this.vEmpresa = {
            id_empresa: 0,
            descripcion: '',
            estatus: '',
            catalogo: [],
            modulo: [],
            perfil: [],
            seccion: [],
            usuario: [],
            acreditante: [],
            pais: [],
            entidad: [],
            municipio: [],
            localidad: [],
            colonia: [],
            financiamiento: []
        }

        return this.vEmpresa;
    }

    inicializaEmpresaRespuesta(): IEmpresaRespuesta{
    
        this.vEmpresaRespuesta = {
            respuesta: false,
            descripcion: '',
            empresa: this.inicializaEmpresa(),
            uid: ''
        }

        return this.vEmpresaRespuesta;
    }
}