import { Injectable } from "@angular/core";
import { IEmpresaRespuesta } from '../interfaces/empresa.interface';
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { ISeccion, ISeccionRespuesta } from "../interfaces/seccion.interface";
import { Observable } from 'rxjs';

@Injectable()
export class SeccionService{

    private vSeccion?: ISeccion;
    private vSeccionRespuesta?: ISeccionRespuesta;
    private url = environment.api_safi_login;

    constructor(private _http: HttpClient){

    }

    seccionAccion(id_usuario: number, operacion: number, seccion: ISeccion): Observable<ISeccionRespuesta>{
        return this._http.post<ISeccionRespuesta>(this.url + 'seccion/SeccionAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, seccion);
    }

    seccionConsulta(id_empresa: number, id_seccion: number, descripcion: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'seccion/' + id_empresa + '/' + id_seccion + '/' + descripcion + '/' + estatus);
    }
    
    inicializaSeccion(): ISeccion {
        this.vSeccion = {
            id_empresa: 0,
            id_seccion: 0,
            descripcion: '',
            estatus: '',
            modulo: [],
        }

        return this.vSeccion;
    }

    inicializaSeccionRespuesta(): ISeccionRespuesta{
    
        this.vSeccionRespuesta = {
            respuesta: false,
            descripcion: '',
            seccion: [],
            uid: ''
        }

        return this.vSeccionRespuesta;
    }
}