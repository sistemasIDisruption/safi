export interface IModulo {
    id_empresa: number;
    id_seccion: number;
    id_modulo: number;
    descripcion: string;
    estatus: string;
    orden: number;
}

export interface IModuloRespuesta {
    respuesta: boolean;
    descripcion: string;
    modulo: IModulo[];
    uid: string;
}

export interface IMenu {
    id_seccion: number;
    seccion: string;
    modulos: IMenuModulo[]
}

export interface IMenuModulo {
    id_modulo: number;
    modulo: string;
    url: string;
    orden: number;
}