import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import * as xml2js from 'xml2js';
import { Observable, Subject } from 'rxjs';

@Injectable()
export class Ws_ReportesService{

    private url = environment.ws_reportes_data;

    constructor( private _http: HttpClient){
    }

    getRepMora(fecha: string, nivel: string, cartVig: string, cartVenc: string, cartRest: string, usuario: string, nomUsuario: string,
      region: string, sucursal: string, asesor: string, tipoProd: string, nivelMora: string): Observable<any>{

        var subject = new Subject<any>();

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="http://172.20.19.90/">
            <soapenv:Header/>
            <soapenv:Body>
                <ns:getRepMora>
                    <ns:fecha>${fecha}</ns:fecha>
                    <ns:nivel>${nivel}</ns:nivel>
                    <ns:cartVig>${cartVig}</ns:cartVig>
                    <ns:cartVenc>${cartVenc}</ns:cartVenc>
                    <ns:cartRest>${cartRest}</ns:cartRest>
                    <ns:usuario>${usuario}</ns:usuario>
                    <ns:nomUsuario>${nomUsuario}</ns:nomUsuario>
                    <ns:region>${region}</ns:region>
                    <ns:sucursal>${sucursal}</ns:sucursal>
                    <ns:asesor>${asesor}</ns:asesor>
                    <ns:tipoProd>${tipoProd}</ns:tipoProd>
                    <ns:nivelMora>${nivelMora}</ns:nivelMora>
                </ns:getRepMora>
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
                    json = json['getRepMoraResponse'];
                    json = json[0];
                    json = json['getRepMoraResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    getRepSaldoCierre(fecha: string, usuario: string): Observable<any>{

        var subject = new Subject<any>();

        const soapMessage = `
        <soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:ns="http://172.20.19.90/">
            <soap:Header/>
            <soap:Body>
                <ns:getRepSaldoCierre>
                    <ns:fecha>${fecha}</ns:fecha>
                    <ns:usuario>${usuario}</ns:usuario>
                </ns:getRepSaldoCierre>
            </soap:Body>
        </soap:Envelope>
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
                    json = json['getRepSaldoCierreResponse'];
                    json = json[0];
                    json = json['getRepSaldoCierreResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    getRepSaldoCierreDeAcreditado(fecha: string, usuario: string): Observable<any>{

        var subject = new Subject<any>();

        const soapMessage = `
        <soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:ns="http://172.20.19.90/">
            <soap:Header/>
            <soap:Body>
                <ns:getRepSaldoCierreAcred>
                    <ns:fecha>${fecha}</ns:fecha>
                    <ns:usuario>${usuario}</ns:usuario>
                </ns:getRepSaldoCierreAcred>
            </soap:Body>
        </soap:Envelope>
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
                    json = json['getRepSaldoCierreAcredResponse'];
                    json = json[0];
                    json = json['getRepSaldoCierreAcredResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }
}
