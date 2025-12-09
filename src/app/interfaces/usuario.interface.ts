import { IPerfil } from "./perfil.interface";

export interface IUsuario {
    id_empresa: number;
    id_usuario: number;
    nombre_1: string;
    nombre_2: string;
    apellido_paterno: string;
    apellido_materno: string;
    nombre_completo: string;
    usuario: string;
    password: string;
    token: string;
    email: string;
    intento: number;
    estatus: string;
    perfil: IPerfil[];
}

export interface IUsuarioRespuesta {
    respuesta: boolean;
    descripcion: string;
    usuario: IUsuario[];
    uid: string;
}