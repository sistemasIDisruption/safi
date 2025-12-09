import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { IColonia, IColoniaRespuesta, IEntidad, IEntidadRespuesta, ILocalidad, ILocalidadRespuesta, IMunicipio, IMunicipioRespuesta, IPais, IPaisRespuesta } from "../interfaces/pais.interface";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";
import { Observable } from "rxjs";

@Injectable()
export class PaisService{

    private vPais?: IPais;
    private vEntidad?: IEntidad;
    private vMunicipio?: IMunicipio;
    private vLocalidad?: ILocalidad;
    private vColonia?: IColonia;

    private vPaisRespuesta?: IPaisRespuesta;
    private vEntidadRespuesta?: IEntidadRespuesta;
    private vMunicipioRespuesta?: IMunicipioRespuesta;
    private vLocalidadRespuesta?: ILocalidadRespuesta;
    private vColoniaRespuesta?: IColoniaRespuesta;
 
    private url = environment.api_safi;

    constructor(private _http: HttpClient){

    }

    paisConsulta(id_pais: number, nombre: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'pais/'  + id_pais + '/' + nombre);
    }

    entidadConsulta(id_pais: number, id_entidad: number, nombre: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'entidad/'  + id_pais + '/' + id_entidad + '/' + nombre );
    }

    municipioConsulta(id_pais: number, id_entidad: number, id_municipio: number, nombre: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'municipio/'  + id_pais + '/' + id_entidad + '/' + id_municipio + '/' + nombre );
    }

    localidadConsulta(id_pais: number, id_entidad: number, id_municipio: number, id_localidad: number, nombre: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'localidad/'  + id_pais + '/' + id_entidad + '/' + id_municipio + '/' + id_localidad  + '/' + nombre );
    }

    coloniaConsulta(id_pais: number, id_entidad: number, id_municipio: number, id_localidad: number, id_colonia:number, nombre: string, codigo_postal: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'colonia/'  + id_pais + '/' + id_entidad + '/' + id_municipio + '/' + id_localidad  + '/' + id_colonia + '/' + nombre + '/' + codigo_postal );
    }

    inicializaPais(): IPais{
        this.vPais = {
            id_pais: 0,
            codigo_pais: '',
            nombre: '',
            nombre_largo: '',
            gentilicio: '',
            entidad: [],
        }

        return this.vPais;
    }

    inicializaEntidad(): IEntidad{
        this.vEntidad = {
            id_pais: 0,
            id_entidad: 0,
            codigo_entidad: '',
            nombre: '',
            abreviatura: '',
            municipio: [],
        }

        return this.vEntidad;
    }

    inicializaMunicipio(): IMunicipio{
        this.vMunicipio = {
            id_pais: 0,
            id_entidad: 0,
            id_municipio: 0,
            codigo_municipio: '',
            nombre: '',
            localidad: [],
        }

        return this.vMunicipio;
    }

    inicializaLocalidad(): ILocalidad{
        this.vLocalidad = {
            id_pais: 0,
            id_entidad: 0,
            id_municipio: 0,
            id_localidad: 0,
            codigo_localidad: '',
            nombre: '',
            colonia: [],
        }

        return this.vLocalidad;
    }

    inicializaColonia(): IColonia{
        this.vColonia = {
            id_pais: 0,
            nombre_pais: '',
            id_entidad: 0,
            nombre_entidad: '',
            id_municipio: 0,
            nombre_municipio: '',
            id_localidad: 0,
            nombre_localidad: '',
            id_colonia: 0,
            codigo_colonia: '',
            nombre: '',
            codigo_postal: '',
        }

        return this.vColonia;
    }
}