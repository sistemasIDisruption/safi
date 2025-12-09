import { Injectable } from "@angular/core";
import { EmpresaService } from "./empresa.service";
import { HttpClient } from "@angular/common/http";
import { IEmpresa, IEmpresaRespuesta } from "../interfaces/empresa.interface";
import { environment } from "src/environments/environment";
import { BehaviorSubject, Observable } from "rxjs";

@Injectable()
export class LoginService{

    //private vEmpresa: IEmpresa = this._empresaService.inicializaEmpresa();
    private url = environment.api_safi_login;
    private vLogin$ = new BehaviorSubject<IEmpresa>(this._empresaService.inicializaEmpresa());
    currentLogin = this.vLogin$.asObservable();

    constructor(private _empresaService: EmpresaService
        , private _http: HttpClient){
    }

    changeEmpresa(pEmpresa: IEmpresa){
        this.vLogin$.next(pEmpresa);
    }

    login(id_empresa: number, usuario: string, password: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'login/' + id_empresa + '/' + usuario + '/' + password);
    }
}