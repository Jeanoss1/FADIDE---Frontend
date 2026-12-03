// Roles del sistema: la seguridad del backend (@PreAuthorize) y las guardas del frontend dependen de ellos
export type RolNombre = 'ADMIN' | 'GESTOR' | 'SUPERVISOR' | 'CLIENTE';

export class Rol {
    idRol: number;
    // Un rol del sistema (RolNombre) o un rol adicional creado por el administrador
    nombre: string;
    descripcion: string | null;
    usuarios: number;
    // true = rol del sistema: no se puede renombrar ni eliminar
    sistema: boolean;
}

export class RolRequest {
    nombre: string;
    descripcion: string | null;
}
