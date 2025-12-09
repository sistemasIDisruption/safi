export interface ISuplemento {
    empresa: string;
    id_suplemento: number;
    codigo_suplemento: string;
    id_fideicomiso: number;
    codigo_fideicomiso: string;
    clave: string;
    fecha: any;
    alias: string;
    // acreditante: string;
    // saldo: number;
    // cuentas: number;
    // fideicomiso: string;
    // fecha_fideicomiso: Date;
}

export interface ISuplemetoRespuesta {
    respuesta: boolean;
    descripcion: string;
    suplemento: ISuplemento[];
    uid: string;
}

export interface ISuplementoCredito {
    acreditado: string;
    importe: number;
    saldo: number;
    agente_dom: string;
    legal_dom: string;
}

export interface ISuplementoCreditoRespuesta {
    respuesta: boolean;
    descripcion: string;
    suplementoCredito: ISuplementoCredito[];
    uid: string;
}

export interface ISuplementoDesglose {
    documentos: string;
    titular: string;
    denominacion: string;
    monto: number;
    tasa_ordinaria: number;
    tasa_moratoria: number;
    periodicidad: string;
    fecha_pago: Date;
    amortizacion: number;
    amortizacion_anticipada: number;
    fecha_vencimiento: Date;
    comisiones: number;
    otro: string;
}

export interface ISuplemetoDesgloseRespuesta {
    respuesta: boolean;
    descripcion: string;
    suplementoDesglose: ISuplementoDesglose[];
    uid: string;
}