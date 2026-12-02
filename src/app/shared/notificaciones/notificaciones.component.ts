import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { catchError, of, switchMap, timer } from 'rxjs';
import { ICONO_NOTIFICACION, Notificacion } from '../../model/notificacion';
import { NotificacionService } from '../../services/notificacion.service';

/**
 * Campana de notificaciones del panel: muestra el número de avisos sin leer, se actualiza cada
 * 60 segundos y al abrir un aviso lo marca como leído y navega al registro relacionado.
 */
@Component({
  imports: [DatePipe, MatBadgeModule, MatButtonModule, MatIconModule, MatMenuModule, MatTooltipModule],
  selector: 'app-notificaciones',
  templateUrl: './notificaciones.component.html',
  styleUrl: './notificaciones.component.css',
})
export class NotificacionesComponent {
  private readonly service = inject(NotificacionService);
  private readonly router = inject(Router);

  protected readonly iconos = ICONO_NOTIFICACION;
  protected $noLeidas = signal(0);
  protected $lista = signal<Notificacion[]>([]);

  constructor() {
    const sub = timer(0, 60_000).pipe(
      switchMap(() => this.service.bandeja().pipe(catchError(() => of(null))))
    ).subscribe(b => {
      if (b) {
        this.$noLeidas.set(b.noLeidas);
        this.$lista.set(b.notificaciones);
      }
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }

  abrir(n: Notificacion) {
    if (!n.leida) {
      this.service.marcarLeida(n.idNotificacion).subscribe(() => {
        this.$lista.update(l => l.map(x => x.idNotificacion === n.idNotificacion ? { ...x, leida: true } : x));
        this.$noLeidas.update(c => Math.max(0, c - 1));
      });
    }
    if (n.ruta) {
      this.router.navigateByUrl(n.ruta);
    }
  }

  marcarTodas(event: Event) {
    event.stopPropagation();
    this.service.marcarTodas().subscribe(() => {
      this.$lista.update(l => l.map(x => ({ ...x, leida: true })));
      this.$noLeidas.set(0);
    });
  }
}
