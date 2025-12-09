import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable()
export class Rpt_GeneradoService {

  private url = environment.rpt_generado;

  constructor( private _http: HttpClient){
  }

  getRepMora (id: number, fecha: string, nivel: string, cartVig: string, cartVenc: string, cartRest: string, usuario: string, nomUsuario: string,
    region: string, sucursal: string, asesor: string, tipoProd: string, nivelMora: string): any{

      return this.url + '?id=' + id + "&fecha=" + fecha + "&nivel=" + nivel + "&cartVig=" + cartVig + "&cartVenc="
      + cartVenc + "&cartRest=" + cartRest + "&usuario=" + usuario + "&nomUsuario=" + nomUsuario + "&region="
      + region + "&sucursal=" + sucursal + "&asesor=" + asesor + "&tipoProd=" + tipoProd + "&nivelMora="
      + nivelMora + "&titulo=" + "Situación de cartera";
  }
}
