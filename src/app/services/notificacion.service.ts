import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { BandejaNotificaciones } from '../model/notificacion';

// Bandeja de notificaciones del usuario autenticado
@Service()
export class NotificacionService {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.HOST}/notificaciones`;

    bandeja() {
        return this.http.get<BandejaNotificaciones>(this.url);
    }

    marcarLeida(id: number) {
        return this.http.patch<void>(`${this.url}/${id}/leida`, null);
    }

    marcarTodas() {
        return this.http.patch<{ actualizadas: number }>(`${this.url}/leidas`, null);
    }
}
