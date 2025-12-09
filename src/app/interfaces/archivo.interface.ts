export interface IArchivo{
    id_empresa: number;
    ubicacion: string;
}

export interface IArchivoRespuesta{
    respuesta: boolean;
    descripcion: string;
    archivo: IArchivo[];
    uid: string;
}