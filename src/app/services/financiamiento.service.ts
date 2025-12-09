import { Injectable } from "@angular/core";
import { IFinanciamiento, IFinanciamientoRespuesta } from "../interfaces/financiamiento.interface";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { CatalogoService } from "./catalogo.service";
import { Observable } from "rxjs";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";

@Injectable()
export class FinanciamientoService{

    private vFinanciamiento?: IFinanciamiento;
    private vFinanciamientoRespuesta?: IFinanciamientoRespuesta;

    private url = environment.api_safi;

    constructor(private _http: HttpClient,
                private _catalogoService: CatalogoService){

    }

    financiamientoAccion(id_usuario: number, operacion: number, financiamiento: IFinanciamiento): Observable<IFinanciamientoRespuesta>{
        return this._http.post<IFinanciamientoRespuesta>(this.url + 'financiamiento/FinanciamientoAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, financiamiento);
    }

    financiamientoConsulta(id_empresa: number, id_acreditante: number, id_financiamiento: number, nombre: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'financiamiento/' + id_empresa + '/' + id_acreditante + '/' + id_financiamiento + '/' + nombre + '/' + estatus);
    }

    inicializaFinanciamiento(): IFinanciamiento {
        this.vFinanciamiento = {
            id_empresa: environment.id_empresa,
            id_financiamiento: 0,
            id_acreditante: 0,
            documentos_origen: '',
            nombre_1: '',
            nombre_2: '',
            apellido_paterno: '',
            apellido_materno: '',
            nombre_completo: '',
            moneda: this._catalogoService.inicializaCatalogo(),
            monto_principal: 0,
            tasa_interes_ordinaria: 0,
            tasa_interes_moratoria: 0,
            periodicidad: this._catalogoService.inicializaCatalogo(),
            fecha_pago_interes: '',
            amortizacion: 0,
            amortizacion_voluntaria: 0,
            fecha_vencimiento: '',
            comisiones: '',
            otros: '',
            estatus: '',
        }

        return this.vFinanciamiento;
    }
}