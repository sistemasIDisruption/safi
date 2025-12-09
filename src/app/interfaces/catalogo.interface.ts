export interface ICatalogo {
    id_empresa: number;
    id_catalogo: number;
    nombre: string;
    estatus: string;
}

export interface ICatalogoRespuesta {
    respuesta: boolean;
    descripcion: string;
    catalogo: ICatalogo[];
    uid: string;
}
