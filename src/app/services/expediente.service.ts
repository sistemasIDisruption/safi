import { Injectable } from "@angular/core";
import { IArchivo, IArchivoRespuesta } from "../interfaces/archivo.interface";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";


@Injectable()
export class ExpendienteService{

    private vArchivo?: IArchivo;
    private vArchivoRespuesta?: IArchivoRespuesta;
    private url = environment.api_safi;

    constructor(private _http: HttpClient){

    }

    expedienteConsulta(id_empresa: number, clave_suplemento: string): Observable<IArchivoRespuesta>{
        return this._http.get<IArchivoRespuesta>(this.url + 'expedientesLegales/' + id_empresa + '/' + clave_suplemento);
    }
    
    inicializaArchivo(): IArchivo {
        this.vArchivo = {
            id_empresa: 0,
            ubicacion: ''
        }

        return this.vArchivo;
    }

    inicializaArchivoRespuesta(): IArchivoRespuesta{
    
        this.vArchivoRespuesta = {
            respuesta: false,
            descripcion: '',
            archivo   : [],
            uid: ''
        }

        return this.vArchivoRespuesta;
    }
}