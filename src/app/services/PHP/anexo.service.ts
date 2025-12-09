import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import { IAnexoC, IAnexoCRespuesta, IAnexoG, IAnexoGRespuesta } from 'src/app/interfaces/PHP/anexo.interface';
import { Observable, throwError } from "rxjs";
import { catchError, map, switchMap } from "rxjs/operators";

@Injectable()
export class PhpAnexoService {

  private vAnexoC?: IAnexoC;
  private vAnexoCRespuesta?: IAnexoCRespuesta;
  private vAnexoG?: IAnexoG;
  private vAnexoGRespuesta?: IAnexoGRespuesta;

  private url = environment.php_service;

  constructor(private _http: HttpClient) {

  }

  phpAnexoC(data: IAnexoC): Observable<boolean> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/pdf'
    });

    return this._http.post(this.url + 'anexo_c.php', data, {
      responseType: 'arraybuffer',
      headers: headers
    })
    .pipe(
      map(response => {
        // Procesar la respuesta aquí
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        window.URL.revokeObjectURL(url);

        // Retornar true indicando que la solicitud se generó correctamente
        return true;
      }),
      catchError(error => {
        // Manejar el error aquí (puedes loggearlo, mostrar un mensaje, etc.)
        console.error('Error en la solicitud:', error);

        // Retornar false indicando que ocurrió un error en la solicitud
        return throwError(false);
      })
    );
  }

  phpAnexoG(data: IAnexoG): Observable<boolean> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/pdf'
    });

    return this._http.post(this.url + 'anexo_g.php', data, {
      responseType: 'arraybuffer',
      headers: headers
    })
    .pipe(
      map(response => {
        // Procesar la respuesta aquí
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        window.URL.revokeObjectURL(url);

        // Retornar true indicando que la solicitud se generó correctamente
        return true;
      }),
      catchError(error => {
        // Manejar el error aquí (puedes loggearlo, mostrar un mensaje, etc.)
        console.error('Error en la solicitud:', error);

        // Retornar false indicando que ocurrió un error en la solicitud
        return throwError(false);
      })
    );
  }

  inicializaAnexoC(): IAnexoC {
    this.vAnexoC = {
      nombre_completo: '',
      tipo_acreditante: '',
      domicilio: '',
      contacto: '',
      cuenta: '',
      representante: '',
    }

    return this.vAnexoC;
  }

  inicializaAnexoCRespuesta(): IAnexoCRespuesta {
    this.vAnexoCRespuesta = {
      respuesta: true,
      descripcion: '',
      anexoC: [],
      uid: ''
    }

    return this.vAnexoCRespuesta;
  }

  inicializaAnexoG(): IAnexoG {
    this.vAnexoG = {
      clave: '',
      acreditante: '',
      documentos_origen: '',
      nombre_completo: '',
      moneda: '',
      monto_principal: '',
      tasa_interes_ordinaria: '',
      tasa_interes_moratoria: '',
      periodicidad: '',
      fecha_pago_interes: '',
      amortizacion: '',
      amortizacion_voluntaria: '',
      fecha_vencimiento: '',
      comisiones: '',
      otros: ''
    }

    return this.vAnexoG;
  }

  inicializaAnexoGRespuesta(): IAnexoGRespuesta {
    this.vAnexoGRespuesta = {
      respuesta: true,
      descripcion: '',
      anexoG: [],
      uid: ''
    }

    return this.vAnexoGRespuesta;
  }
}



