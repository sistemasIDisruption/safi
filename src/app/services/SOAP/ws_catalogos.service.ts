import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { ITipoProducto } from "src/app/interfaces/SOAP/tipoProducto.interface";
import { environment } from "src/environments/environment";
import * as xml2js from 'xml2js';
import { Observable, Subject } from 'rxjs';
import { IRegion } from "src/app/interfaces/SOAP/region.interface";
import { ISucursal } from "src/app/interfaces/SOAP/sucursal.interface";
import { IAsesor } from "src/app/interfaces/SOAP/asesor.interface";
import { ISuplemento, ISuplementoCredito, ISuplementoDesglose } from "src/app/interfaces/suplemento.interface";
import { ICreditoSubyacente } from "src/app/interfaces/SOAP/creditoSubyacente.interface";
import { IPasivoActivo, IPasivoActivoTabla } from "src/app/interfaces/pasivoActivo";

@Injectable()
export class Ws_CatalogosService{

    private url = environment.ws_catalogos_datalatam1;

    constructor( private _http: HttpClient){
    }

    catalogoGeneral(tipo: number, params: string[]): Observable<any>{
        let parametros: string = '';
        var subject = new Subject<any>();

        for(let i = 0; i < params.length; i++){
            parametros += `<tem:string>${params[i]}</tem:string>`;
        }

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
            <soapenv:Body>
                <tem:getCatalogoGral>
                    <tem:tipo>${tipo}</tem:tipo>
                    <tem:Params>
                        ${parametros}
                    </tem:Params>
                </tem:getCatalogoGral>
            </soapenv:Body>
        </soapenv:Envelope>
        `;

        const headers = new HttpHeaders({
            'Content-Type': 'text/xml; charset=utf-8',
        });

        this._http.post(this.url, soapMessage, {headers, responseType: 'text'}).subscribe(
            response => {
                xml2js.parseString(response, function (err, resultado) {

                    const jsonResponse = JSON.stringify(resultado);

                    let json = JSON.parse(jsonResponse);

                    json = json['soap:Envelope'];
                    json = json['soap:Body'];
                    json = json[0];
                    json = json['getCatalogoGralResponse'];
                    json = json[0];
                    json = json['getCatalogoGralResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    catalogoUsuario(tipo: number, params: string[]): Observable<any>{
        let parametros: string = '';
        var subject = new Subject<any>();

        for(let i = 0; i < params.length; i++){
            parametros += `<tem:string>${params[i]}</tem:string>`;
        }

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
            <soapenv:Header/>
            <soapenv:Body>
            <tem:getCatalogoUsuario>
                    <tem:tipo>${tipo}</tem:tipo>
                    <tem:Params>
                        ${parametros}
                    </tem:Params>
                </tem:getCatalogoUsuario>
            </soapenv:Body>
        </soapenv:Envelope>
        `;

        const headers = new HttpHeaders({
            'Content-Type': 'text/xml; charset=utf-8',
        });

        this._http.post(this.url, soapMessage, {headers, responseType: 'text'}).subscribe(
            response => {
                xml2js.parseString(response, function (err, resultado) {
                    const jsonResponse = JSON.stringify(resultado);

                    let json = JSON.parse(jsonResponse);

                    json = json['soap:Envelope'];
                    json = json['soap:Body'];
                    json = json[0];
                    json = json['getCatalogoUsuarioResponse'];
                    json = json[0];
                    json = json['getCatalogoUsuarioResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    catalogoListado(tipo: number, params: string[]): Observable<any>{
        let parametros: string = '';
        var subject = new Subject<any>();

        for(let i = 0; i < params.length; i++){
            parametros += `<tem:string>${params[i]}</tem:string>`;
        }

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
            <soapenv:Header/>
            <soapenv:Body>
            <tem:getListado>
                <tem:tipo>${tipo}</tem:tipo>
                <tem:Params>
                    ${parametros}
                </tem:Params>
            </tem:getListado>
            </soapenv:Body>
        </soapenv:Envelope>
        `;

        const headers = new HttpHeaders({
            'Content-Type': 'text/xml; charset=utf-8',
        });

        this._http.post(this.url, soapMessage, {headers, responseType: 'text'}).subscribe(
            response => {
                xml2js.parseString(response, function (err, resultado) {
                    const jsonResponse = JSON.stringify(resultado);

                    let json = JSON.parse(jsonResponse);

                    json = json['soap:Envelope'];
                    json = json['soap:Body'];
                    json = json[0];
                    json = json['getListadoResponse'];
                    json = json[0];
                    json = json['getListadoResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    infoRegistro(tipo: number, params: string[]): Observable<any>{
        let parametros: string = '';
        var subject = new Subject<any>();

        for(let i = 0; i < params.length; i++){
            parametros += `<tem:string>${params[i]}</tem:string>`;
        }

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tem="http://tempuri.org/">
            <soapenv:Header/>
            <soapenv:Body>
            <tem:getInfoRegistro>
                <tem:tipo>${tipo}</tem:tipo>
                <tem:Params>
                    ${parametros}
                </tem:Params>
            </tem:getInfoRegistro>
            </soapenv:Body>
        </soapenv:Envelope>
        `;

        const headers = new HttpHeaders({
            'Content-Type': 'text/xml; charset=utf-8',
        });

        this._http.post(this.url, soapMessage, {headers, responseType: 'text'}).subscribe(
            response => {
                xml2js.parseString(response, function (err, resultado) {
                    const jsonResponse = JSON.stringify(resultado);

                    let json = JSON.parse(jsonResponse);

                    json = json['soap:Envelope'];
                    json = json['soap:Body'];
                    json = json[0];
                    json = json['getInfoRegistroResponse'];
                    json = json[0];
                    json = json['getInfoRegistroResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    inicializaAsesor(): IAsesor{
        let vAsesor: IAsesor = {
            nombrec: '',
            nombre1: '',
            nombre2: '',
            primape: '',
            segape: '',
            codigo: ''
        }

        return vAsesor;
    }

    inicializaRegion(): IRegion{
        let vRegion: IRegion = {
            empresa: '',
            codigo: '',
            nombre: '',
            cdgpe: ''
        }

        return vRegion;
    }

    inicializaTipoProducto(): ITipoProducto {
        let vTipoProducto: ITipoProducto = {
            empresa: '',
            codigo: '',
            nombre: ''
        }

        return vTipoProducto;
    }

    inicializaSucursal(): ISucursal {
        let vSucursal: ISucursal = {
            empresa: '',
            codigo: '',
            nombre: '',
            cdgpe: '',
            cdgrg: ''
        }

        return vSucursal;
    }

    inicializaSuplemento(): ISuplemento{
        let vSuplemento: ISuplemento = {
            empresa: '',
            id_suplemento: 0,
            codigo_suplemento: '',
            id_fideicomiso: 0,
            codigo_fideicomiso: '',
            clave: '',
            fecha: '',
            alias: '',
            // acreditante: '',
            // saldo: 0,
            // cuentas: 0,
            // fideicomiso: '',
            // fecha_fideicomiso: new Date
        }

        return vSuplemento;
    }

    inicializaSuplementoCredito(): ISuplementoCredito{
        let vSuplementoCredito: ISuplementoCredito = {
            acreditado: '',
            importe: 0,
            saldo: 0,
            agente_dom: '',
            legal_dom: ''
        }

        return vSuplementoCredito;
    }

    inicializaSuplementoDesglose(): ISuplementoDesglose{
        let vSuplementoDesglose: ISuplementoDesglose = {
            documentos: '',
            titular: '',
            denominacion: '',
            monto: 0,
            tasa_ordinaria: 0,
            tasa_moratoria: 0,
            periodicidad: '',
            fecha_pago: new Date,
            amortizacion: 0,
            amortizacion_anticipada: 0,
            fecha_vencimiento: new Date,
            comisiones: 0,
            otro: ''
        }

        return vSuplementoDesglose;
    }

    inicializaCreditoSubyacente(): ICreditoSubyacente{
        let vCreditoSubyacente: ICreditoSubyacente = {
            empresa: '',
            codigo: '',
            codigo_fideicomiso: '',
            clave: '',
            fecha: '',
            alias: '',
            secuencia: '',
            fecha_suplemento: '',
            inicio: '',
            fin: '',
            cantidad: 0,
            fecha_proximo_pago: '',
            saldo_capital: 0,
            nombre_acreditado: ''
        }

        return vCreditoSubyacente;
    }

    inicializaPasivoActivo(): IPasivoActivo{
        let vPasivoActivo: IPasivoActivo = {
            codigo: '',
            ciclo: '',
            clns: '',
            inicio: '',
            cantentre: 0,
            tasa: 0,
            tasaanual: 0,
            plazo: 0,
            tipocredito: '',
            garantia: '',
            cdgfid: '',
            cdgsup: '',
            fecsup: '',
            periodicidad: '',
            fproxpago: '',
            sdo_capital: 0,
            sdo_interes: 0,
            nomacred: '',
            nomasesor: '',
            denominacion: '',
            clave: '',
            alias: '',
            margenint: 0,
            periodicidadcap: ''
        }

        return vPasivoActivo;
    }

    inicializaPasivoActivoTabla(): IPasivoActivoTabla{
        let vPasivoActivoTabla: IPasivoActivoTabla = {
            cantidad: 0,
            capital: 0,
            cdgclns: '',
            cdgem: '',
            cdgpe: '',
            ciclo: '',
            clns: '',
            fecha: '',
            fecha_calc: '',
            fecha_pago: '',
            interes: 0,
            moneda: '',
            nopago: 0,
            estatus: ''
        }

        return vPasivoActivoTabla;
    }
}
