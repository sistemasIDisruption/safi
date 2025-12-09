import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import * as xml2js from 'xml2js';
import { Observable, Subject } from 'rxjs';
import { IIndicadores } from "src/app/interfaces/indicadores.interface";
import { IGraficas } from "src/app/interfaces/graficas.interface";

@Injectable()
export class Ws_ReportesDatalatam1Service{

    private url = environment.ws_reportes_datalatam1;

    constructor( private _http: HttpClient){
    }

    getRepIndicadores(moneda: string): Observable<any>{
        var subject = new Subject<any>();

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="http://172.20.19.90/">
            <soapenv:Header/>
            <soapenv:Body>
                <ns:getRepIndicadores>
                    <ns:moneda>${moneda}</ns:moneda>
                </ns:getRepIndicadores>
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
                    json = json['getRepIndicadoresResponse'];
                    json = json[0];
                    json = json['getRepIndicadoresResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    getRepGraficas(tipo: string, usuario: string): Observable<any>{
        var subject = new Subject<any>();

        const soapMessage = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns="http://172.20.19.90/">
        <soapenv:Header/>
            <soapenv:Body>
                <ns:getRepGraficas>
                    <ns:tipo>${tipo}</ns:tipo>
                    <!--Optional:-->
                    <ns:usuario>${usuario}</ns:usuario>
                </ns:getRepGraficas>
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
                    json = json['getRepGraficasResponse'];
                    json = json[0];
                    json = json['getRepGraficasResult'];
                    json = json[0];

                    xml2js.parseString(json, function (err, respuesta) {
                        subject.next(respuesta);
                    })
                })
            }
        );

        return subject.asObservable();
    }

    inicializaIndicadores(): IIndicadores{
        let vIndicadores: IIndicadores = {
            cdgmo: '',
            moneda: '',
            devengo: 0,
            indice_morosidad: 0,
            monto_invertido: 0,
            pagado_capital: 0,
            pagado_interes: 0,
            saldo_capital: 0,
        }

        return vIndicadores;
    }

    inicializaGraficas(): IGraficas{
        let vGraficas: IGraficas = {
            cdgem: '',
            serie: '',
            valor: 0,
            cdgpe: '',
            tipo: 0,
        }

        return vGraficas;
    }
}
