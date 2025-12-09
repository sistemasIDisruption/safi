export interface IPerfilModulo {
    id_empresa: number;
    id_perfil: number;
    id_modulo: number[];
}

export interface IPerfilModuloRespuesta {
    respuesta: boolean;
    descripcion: string;
    perfilModulo: IPerfilModulo[];
    uid: string;
}