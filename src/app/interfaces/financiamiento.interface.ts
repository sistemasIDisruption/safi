import { ICatalogo } from "./catalogo.interface";

export interface IFinanciamiento {
    id_empresa: number;
    id_financiamiento: number;
    id_acreditante: number;
    documentos_origen: string;
    nombre_1: string;
    nombre_2: string;
    apellido_paterno: string;
    apellido_materno: string;
    nombre_completo: string;
    moneda: ICatalogo;
    monto_principal: number;
    tasa_interes_ordinaria: number;
    tasa_interes_moratoria: number;
    periodicidad: ICatalogo;
    fecha_pago_interes: string;
    amortizacion: number;
    amortizacion_voluntaria: number;
    fecha_vencimiento: string;
    comisiones: string;
    otros: string;
    estatus: string;
}

export interface IFinanciamientoRespuesta {
    respuesta: boolean;
    descripcion: string;
    financiamiento: IFinanciamiento[];
    uid: string;
}