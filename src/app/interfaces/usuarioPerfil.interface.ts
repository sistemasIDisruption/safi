export interface IUsuarioPerfil {
    id_empresa: number;
    id_usuario: number;
    id_perfil: number[];
}

export interface IUsuarioPerfilRespuesta {
    respuesta: boolean;
    descripcion: string;
    usuarioPerfil: IUsuarioPerfil[];
    uid: string;
}