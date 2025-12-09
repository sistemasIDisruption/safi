export interface IIndicadores {
    cdgmo: string;
    moneda: string;
    devengo: number;
    indice_morosidad: number;
    monto_invertido: number;
    pagado_capital: number;
    pagado_interes: number;
    saldo_capital: number;   
}

export interface IIndicadoresRespuesta {
    respuesta: boolean;
    descripcion: string;
    indicadores: IIndicadores;
    uid: string;
}