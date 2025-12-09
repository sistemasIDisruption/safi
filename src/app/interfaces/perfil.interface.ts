import { ISeccion } from "./seccion.interface";

export interface IPerfil {
    id_empresa: number;
    id_perfil: number;
    descripcion: string;
    estatus: string;
    seccion: ISeccion[]
}

export interface IPerfilRespuesta {
    respuesta: boolean;
    descripcion: string;
    perfil: IPerfil[];
    uid: string;
}