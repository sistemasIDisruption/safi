export interface IPais {
    id_pais: number;
    codigo_pais: string;
    nombre: string;
    nombre_largo: string;
    gentilicio: string;
    entidad: IEntidad[];
}

export interface IPaisRespuesta {
    respuesta: boolean;
    descripcion: string;
    pais: IPais;
    uid: string;
}

export interface IEntidad {
    id_pais: number;
    id_entidad: number;
    codigo_entidad: string;
    nombre: string;
    abreviatura: string;
    municipio: IMunicipio[];
}

export interface IEntidadRespuesta {
    respuesta: boolean;
    descripcion: string;
    entidad: IEntidad;
    uid: string;
}

export interface IMunicipio {
    id_pais: number;
    id_entidad: number;
    id_municipio: number;
    codigo_municipio: string;
    nombre: string;
    localidad: ILocalidad[];
}

export interface IMunicipioRespuesta {
    respuesta: boolean;
    descripcion: string;
    municipio: IMunicipio;
    uid: string;
}

export interface ILocalidad {
    id_pais: number;
    id_entidad: number;
    id_municipio: number;
    id_localidad: number;
    codigo_localidad: string;
    nombre: string;
    colonia: IColonia[];
}

export interface ILocalidadRespuesta {
    respuesta: boolean;
    descripcion: string;
    localidad: ILocalidad;
    uid: string;
}

export interface IColonia {
    id_pais: number;
    nombre_pais: string;
    id_entidad: number;
    nombre_entidad: string;
    id_municipio: number;
    nombre_municipio: string;
    id_localidad: number;
    nombre_localidad: string;
    id_colonia: number;
    codigo_colonia: string;
    nombre: string;
    codigo_postal: string;
}

export interface IColoniaRespuesta {
    respuesta: boolean;
    descripcion: string;
    colonia: IColonia;
    uid: string;
}