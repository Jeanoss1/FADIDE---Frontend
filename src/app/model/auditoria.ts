// Registro de auditoría generado por el backend (quién, qué y cuándo)
export class Auditoria {
    idAuditoria: number;
    fecha: string;
    usuario: string;
    accion: string;
    entidad: string;
    idRegistro: number | null;
    metodo: string;
    ruta: string;
    estadoHttp: number;
    ip: string | null;
    detalle: string | null;
}

export const ACCIONES_AUDITORIA = [
    { value: 'CREAR', label: 'Crear' },
    { value: 'ACTUALIZAR', label: 'Actualizar' },
    { value: 'CAMBIAR_ESTADO', label: 'Cambiar estado' },
    { value: 'ELIMINAR', label: 'Eliminar' },
    { value: 'INICIO_SESION', label: 'Inicio de sesión' },
    { value: 'INICIO_SESION_GOOGLE', label: 'Inicio con Google' },
    { value: 'INICIO_SESION_FALLIDO', label: 'Inicio de sesión fallido' },
    { value: 'CIERRE_SESION', label: 'Cierre de sesión' },
    { value: 'REGISTRO', label: 'Registro de cliente' },
    { value: 'ACCESO_DENEGADO', label: 'Acceso denegado' },
];

export const ENTIDADES_AUDITORIA = ['Usuario', 'Rol', 'Cliente', 'Contratista', 'Obra', 'Licencia', 'Contrato', 'Pago',
    'Penalidad', 'Supervisión', 'Observación', 'Evidencia', 'Evidencia de Penalidad', 'Sesión'];
