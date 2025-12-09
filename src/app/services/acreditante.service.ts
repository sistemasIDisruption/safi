import { Injectable } from "@angular/core";
import { IAcreditante, IAcreditanteContacto, IAcreditanteContactoRespuesta, IAcreditanteCuenta, IAcreditanteCuentaRespuesta, IAcreditanteDomicilio, IAcreditanteDomicilioRespuesta, IAcreditanteRepresentante, IAcreditanteRepresentanteRespuesta, IAcreditanteRespuesta } from "../interfaces/acreditante.interface";
import { environment } from "src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { IEmpresaRespuesta } from "../interfaces/empresa.interface";
import { CatalogoService } from "./catalogo.service";
import { PaisService } from "./pais.service";

@Injectable()
export class AcreditanteService{

    private vAcreditante?: IAcreditante;
    private vAcreditanteContacto?: IAcreditanteContacto;
    private vAcreditanteCuenta?: IAcreditanteCuenta;
    private vAcreditanteDomicilio?: IAcreditanteDomicilio;
    private vAcreditanteRepresentante?: IAcreditanteRepresentante;
    private vAcreditanteRespuesta?: IAcreditanteRespuesta;
    private vAcreditanteContactoRespuesta?: IAcreditanteContactoRespuesta;
    private vAcreditanteCuentaRespuesta?: IAcreditanteCuentaRespuesta;
    private vAcreditanteDomicilioRespuesta?: IAcreditanteDomicilioRespuesta;
    private vAcreditanteRepresentanteRespuesta?: IAcreditanteRepresentanteRespuesta;
    
    private url = environment.api_safi;

    constructor(private _http: HttpClient,
                private _catalogoService: CatalogoService,
                private _paisService: PaisService){

    }

    acreditanteAccion(id_usuario: number, operacion: number, acreditante: IAcreditante): Observable<IAcreditanteRespuesta>{
        return this._http.post<IAcreditanteRespuesta>(this.url + 'acreditante/AcreditanteAccion?id_usuario=' + id_usuario + '&operacion=' + operacion, acreditante);
    }

    acreditanteConsulta(id_empresa: number, id_acreditante: number, id_suplemento: number, nombre: string, estatus: string): Observable<IEmpresaRespuesta>{
        return this._http.get<IEmpresaRespuesta>(this.url + 'acreditante/' + id_empresa + '/' + id_acreditante + '/' + id_suplemento + '/' + nombre + '/' + estatus);
    }

    inicializaAcreditante(): IAcreditante {
        this.vAcreditante = {
            id_empresa: environment.id_empresa,
            id_acreditante: 0,
            id_fideicomiso: 0,
            id_suplemento: 0,
            personalidad: this._catalogoService.inicializaCatalogo(),
            tipo_acreditante: this._catalogoService.inicializaCatalogo(),
            denominacion: '',
            nombre_1: '',
            nombre_2: '',
            apellido_paterno: '',
            apellido_materno: '',
            nombre_completo: '',
            contacto: [],
            cuenta: [],
            domicilio: [],
            representante: [],
            estatus: '',
        }

        return this.vAcreditante;
    }

    inicializaAcreditanteCuenta(): IAcreditanteCuenta {
        this.vAcreditanteCuenta = {
            id_empresa: environment.id_empresa,
            id_acreditante_cuenta: 0,
            id_acreditante: 0,
            banco: this._catalogoService.inicializaCatalogo(),
            beneficiario: '',
            cuenta_bancaria: '',
            numero_cuenta: '',
            clabe: '',
            estatus: '',
        }
        
        return this.vAcreditanteCuenta;
    }

    inicializaAcreditanteContacto(): IAcreditanteContacto {
        this.vAcreditanteContacto = {
            id_empresa: environment.id_empresa,
            id_acreditante_contacto: 0,
            id_acreditante: 0,
            nombre_1: '',
            nombre_2: '',
            apellido_paterno: '',
            apellido_materno: '',
            nombre_completo: '',
            cargo: this._catalogoService.inicializaCatalogo(),
            telefono_1: '',
            email_1: '',
            telefono_2: '',
            email_2: '',
            estatus: '',
        }
        
        return this.vAcreditanteContacto;
    }

    inicializaAcreditanteDomicilio(): IAcreditanteDomicilio {
        this.vAcreditanteDomicilio = {
            id_empresa: environment.id_empresa,
            id_acreditante_domicilio: 0,
            id_acreditante: 0,
            tipo_domicilio: this._catalogoService.inicializaCatalogo(),
            colonia: this._paisService.inicializaColonia(),
            estado_domicilio: this._catalogoService.inicializaCatalogo(),
            calle: '',
            no_exterior: '',
            no_interior: '',
            entre_calles: '',
            estatus: '',
        }
        
        return this.vAcreditanteDomicilio;
    }

    inicializaAcreditanteRepresentante(): IAcreditanteRepresentante {
        this.vAcreditanteRepresentante = {
            id_empresa: environment.id_empresa,
            id_acreditante_representante: 0,
            id_acreditante: 0,
            nombre_1: '',
            nombre_2: '',
            apellido_paterno: '',
            apellido_materno: '',
            nombre_completo: '',
            cargo: this._catalogoService.inicializaCatalogo(),
            estatus: '',
        }
        
        return this.vAcreditanteRepresentante;
    }
}