import { IAcreditante } from "./acreditante.interface";
import { ICatalogo } from "./catalogo.interface";
import { IFinanciamiento } from "./financiamiento.interface";
import { IModulo } from "./modulo.interface";
import { IColonia, IEntidad, ILocalidad, IMunicipio, IPais } from "./pais.interface";
import { IPerfil } from "./perfil.interface";
import { ISeccion } from "./seccion.interface";
import { IUsuario } from "./usuario.interface";

export interface IEmpresa {
    id_empresa: number;
    descripcion: string;
    estatus: string;
    catalogo: ICatalogo[];
    modulo: IModulo[];
    perfil: IPerfil[];
    seccion: ISeccion[];
    usuario: IUsuario[];
    acreditante: IAcreditante[];
    pais: IPais[];
    entidad: IEntidad[];
    municipio: IMunicipio[];
    localidad: ILocalidad[];
    colonia: IColonia[];
    financiamiento: IFinanciamiento[];
}

export interface IEmpresaRespuesta {
    respuesta: boolean;
    descripcion: string;
    empresa: IEmpresa;
    uid: string;
}

export interface IEmpresasRespuesta {
    respuesta: boolean;
    descripcion: string;
    empresa: IEmpresa[];
    uid: string;
}