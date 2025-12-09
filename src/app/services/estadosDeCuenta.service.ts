import { Injectable } from "@angular/core";
import { IArchivo, IArchivoRespuesta } from "../interfaces/archivo.interface";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";


@Injectable()
export class EstadosDeCuentaService{

    private vArchivo?: IArchivo;
    private vArchivoRespuesta?: IArchivoRespuesta;
    private url = environment.api_safi;

    constructor(private _http: HttpClient){

    }

    estadosDeCuentaConsulta(id_empresa: number, anio: number, mes: number): Observable<IArchivoRespuesta>{
        return this._http.get<IArchivoRespuesta>(this.url + 'estadosDeCuenta/' + id_empresa + '/' + anio + '/' + mes);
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