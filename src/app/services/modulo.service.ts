import { Injectable } from "@angular/core";
import { IEmpresaRespuesta } from '../interfaces/empresa.interface';
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { IModulo, IModuloRespuesta, IMenu, IMenuModulo } from '../interfaces/modulo.interface';

@Injectable()
export class ModuloService{

    private vModulo?: IModulo;
    private vMenu?: IMenu;
    private vMenuModulo?: IMenuModulo;
    private vModuloRespuesta?: IModuloRespuesta;
    private url = environment.api_safi_login;

    constructor(private _http: HttpClient){

    }

    moduloAccion(id_usuario: number, operacion: number, modulo: IModulo): Observable<IModuloRespuesta>{
        return this._http.post<IModuloRespuesta>(this.url + 'modulo/ModuloAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, modulo);
    }

    moduloConsulta(id_empresa: number, id_seccion: number, id_modulo: number, descripcion: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'modulo/' + id_empresa + '/' + id_seccion + '/' + id_modulo + '/' + descripcion + '/' + estatus);
    }

    inicializaMenu(): IMenu {
        this.vMenu = {
            id_seccion: 0,
            seccion: '',
            modulos: []
        }

        return this.vMenu;
    }

    inicializaMenuModulo(): IMenuModulo {
        this.vMenuModulo = {
            id_modulo: 0,
            modulo: '',
            url: '',
            orden: 0
        }

        return this.vMenuModulo;
    }
    
    inicializaModulo(): IModulo {
        this.vModulo = {
            id_empresa: 0,
            id_seccion: 0,
            id_modulo: 0,
            descripcion: '',
            estatus: '',
            orden: 0,
        }

        return this.vModulo;
    }

    inicializaModuloRespuesta(): IModuloRespuesta{
    
        this.vModuloRespuesta = {
            respuesta: false,
            descripcion: '',
            modulo: [],
            uid: ''
        }

        return this.vModuloRespuesta;
    }
}