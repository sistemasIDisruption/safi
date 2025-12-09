import { IModulo } from "./modulo.interface";

export interface ISeccion {
    id_empresa: number;
    id_seccion: number;
    descripcion: string;
    estatus: string;
    modulo: IModulo[]
}

export interface ISeccionRespuesta {
    respuesta: boolean;
    descripcion: string;
    seccion: ISeccion[];
    uid: string;
}