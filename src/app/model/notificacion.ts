export class Notificacion {
    idNotificacion: number;
    tipo: string;
    titulo: string;
    mensaje: string;
    ruta: string | null;
    leida: boolean;
    fecha: string;
}

// Respuesta de GET /api/notificaciones: total sin leer + últimas notificaciones
export class BandejaNotificaciones {
    noLeidas: number;
    notificaciones: Notificacion[];
}

export const ICONO_NOTIFICACION: Record<string, string> = {
    LICENCIA_POR_VENCER: 'event_busy',
    LICENCIA_VENCIDA: 'gpp_bad',
    PAGO_REGISTRADO: 'payments',
    PENALIDAD_APLICADA: 'gavel',
    SUPERVISION_REGISTRADA: 'fact_check',
};
