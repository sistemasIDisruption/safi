export interface IGraficas {
    cdgem: string;
    serie: string;
    valor: number;
    cdgpe: string;
    tipo: number;
}

export interface IGraficasRespuesta {
    respuesta: boolean;
    descripcion: string;
    graficas: IGraficas;
    uid: string;
}