import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ACCIONES_AUDITORIA, ENTIDADES_AUDITORIA } from '../../model/auditoria';
import { AuditoriaService } from '../../services/auditoria.service';
import { FiltrosListadoComponent, SelectFiltro } from '../../shared/filtros-listado/filtros-listado.component';
import { PagedList } from '../../shared/paged-list';

// Consulta de la auditoría (solo ADMIN): quién hizo qué, sobre qué registro y cuándo
@Component({
  imports: [
    DatePipe,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    FiltrosListadoComponent
  ],
  selector: 'app-auditoria',
  templateUrl: './auditoria.component.html',
})
export class AuditoriaComponent {
  private readonly auditoriaService = inject(AuditoriaService);
  protected readonly list = new PagedList(this.auditoriaService, { sort: 'fecha,desc', size: 20 });
  protected readonly acciones = new Map(ACCIONES_AUDITORIA.map(a => [a.value, a.label]));
  protected readonly filtros: SelectFiltro[] = [
    { key: 'estado', label: 'Acción', options: ACCIONES_AUDITORIA },
    { key: 'entidad', label: 'Entidad', options: ENTIDADES_AUDITORIA.map(e => ({ value: e, label: e })) }
  ];
  protected displayedColumns = ['fecha', 'usuario', 'accion', 'entidad', 'idRegistro', 'ip', 'detalle'];

  // Color de la etiqueta según la gravedad de la acción
  claseAccion(accion: string): string {
    if (accion === 'ELIMINAR' || accion.endsWith('FALLIDO') || accion === 'ACCESO_DENEGADO') return 'badge badge-danger';
    if (accion === 'CREAR' || accion.startsWith('INICIO_SESION') || accion === 'REGISTRO') return 'badge badge-success';
    return 'badge badge-orange';
  }
}
