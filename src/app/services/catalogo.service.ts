import { Injectable } from "@angular/core";
import { ICatalogo, ICatalogoRespuesta } from "../interfaces/catalogo.interface";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";
import { Observable } from "rxjs";

@Injectable()
export class CatalogoService{

    private vCatalogo?: ICatalogo;
    private vCatalogoRespuesta?: ICatalogoRespuesta;
 
    private url = environment.api_safi;

    constructor(private _http: HttpClient){

    }

    catalogoAccion(tabla: string, id_usuario: number, operacion: number, catalogo: ICatalogo): Observable<ICatalogoRespuesta>{
        return this._http.post<ICatalogoRespuesta>(this.url + 'catalogo/ICatalogoRespuesta?tabla=' + '&id_usuario=' + id_usuario + '&operacion=' + operacion, catalogo);
    }

    catalogoConsulta(id_empresa: number, tabla: string, id_catalogo: number, nombre: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'catalogo/' + id_empresa + '/' + tabla + '/' + id_catalogo + '/' + nombre + '/' + estatus);
    }

    inicializaCatalogo(): ICatalogo{
        this.vCatalogo = {
            id_empresa: 0,
            id_catalogo: 0,
            nombre: '',
            estatus: ''
        }

        return this.vCatalogo;
    }
}