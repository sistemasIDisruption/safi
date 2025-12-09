import { ICatalogo } from "./catalogo.interface";
import { IColonia } from "./pais.interface";

export interface IAcreditante {
    id_empresa: number;
    id_acreditante: number;
    id_fideicomiso: number;
    id_suplemento: number;
    personalidad: ICatalogo;
    tipo_acreditante: ICatalogo;
    denominacion: string;
    nombre_1: string;
    nombre_2: string;
    apellido_paterno: string;
    apellido_materno: string;
    nombre_completo: string;
    contacto: IAcreditanteContacto[];
    cuenta: IAcreditanteCuenta[];
    domicilio: IAcreditanteDomicilio[];
    representante: IAcreditanteRepresentante[];
    estatus: string;
}

export interface IAcreditanteRespuesta {
    respuesta: boolean;
    descripcion: string;
    acreditante: IAcreditante[];
    uid: string;
}

export interface IAcreditanteContacto {
    id_empresa: number;
    id_acreditante_contacto: number;
    id_acreditante: number;
    nombre_1: string;
    nombre_2: string;
    apellido_paterno: string;
    apellido_materno: string;
    nombre_completo: string;
    cargo : ICatalogo
    telefono_1: string;
    email_1: string;
    telefono_2: string;
    email_2: string;
    estatus: string;
}

export interface IAcreditanteContactoRespuesta {
    respuesta: boolean;
    descripcion: string;
    acreditante_contacto: IAcreditanteContacto[];
    uid: string;
}

export interface IAcreditanteCuenta {
    id_empresa: number;
    id_acreditante_cuenta: number;
    id_acreditante: number;
    banco : ICatalogo
    beneficiario: string;
    cuenta_bancaria: string;
    numero_cuenta: string;
    clabe: string;
    estatus: string;
}

export interface IAcreditanteCuentaRespuesta {
    respuesta: boolean;
    descripcion: string;
    acreditante_cuenta: IAcreditanteCuenta[];
    uid: string;
}

export interface IAcreditanteDomicilio {
    id_empresa: number;
    id_acreditante_domicilio: number;
    id_acreditante: number;
    tipo_domicilio: ICatalogo
    colonia: IColonia;
    estado_domicilio: ICatalogo
    calle: string;
    no_exterior: string;
    no_interior: string;
    entre_calles: string;
    estatus: string;
}

export interface IAcreditanteDomicilioRespuesta {
    respuesta: boolean;
    descripcion: string;
    acreditante_domicilio: IAcreditanteDomicilio[];
    uid: string;
}

export interface IAcreditanteRepresentante {
    id_empresa: number;
    id_acreditante_representante: number;
    id_acreditante: number;
    nombre_1: string;
    nombre_2: string;
    apellido_paterno: string;
    apellido_materno: string;
    nombre_completo: string;
    cargo: ICatalogo;
    estatus: string;
}

export interface IAcreditanteRepresentanteRespuesta {
    respuesta: boolean;
    descripcion: string;
    acreditante_representante: IAcreditanteRepresentante[];
    uid: string;
}