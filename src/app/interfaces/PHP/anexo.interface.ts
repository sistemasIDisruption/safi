export interface IAnexoC {
    nombre_completo: string;
    tipo_acreditante: string;
    domicilio: string;
    contacto: string;
    cuenta: string;
    representante: string
}

export interface IAnexoCRespuesta {
  respuesta: boolean;
  descripcion: string;
  anexoC: IAnexoC[];
  uid: string;
}

export interface IAnexoG {
  clave: string;
  acreditante: string;
  documentos_origen: string;
  nombre_completo: string;
  moneda: string;
  monto_principal: string;
  tasa_interes_ordinaria: string;
  tasa_interes_moratoria: string;
  periodicidad: string;
  fecha_pago_interes: string;
  amortizacion: string;
  amortizacion_voluntaria: string;
  fecha_vencimiento: string;
  comisiones: string;
  otros: string;
}

export interface IAnexoGRespuesta {
  respuesta: boolean;
  descripcion: string;
  anexoG: IAnexoG[];
  uid: string;
}