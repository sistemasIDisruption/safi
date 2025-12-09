export interface IPasivoActivo {
    codigo: string;
    ciclo: string;
    clns: string;
    inicio: string;
    cantentre: number;
    tasa: number;
    tasaanual: number;
    plazo: number;
    tipocredito: string;
    garantia: string;
    cdgfid: string;
    cdgsup: string;
    fecsup: string;
    periodicidad: string;
    periodicidadcap: string;
    fproxpago: string;
    sdo_capital: number;
    sdo_interes: number;
    nomacred: string;
    nomasesor: string;
    denominacion: string;
    clave: string;
    alias: string;
    margenint: number;
}

export interface IPasivoActivoTabla {
    cantidad: number,
    capital: number,
    cdgclns: string,
    cdgem: string,
    cdgpe: string,
    ciclo: string,
    clns: string,
    fecha: string,
    fecha_calc: string,
    fecha_pago: string,
    interes: number,
    moneda: string,
    nopago: number,
    estatus: string,
}