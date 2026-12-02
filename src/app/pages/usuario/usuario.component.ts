import { Component, computed, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter, switchMap } from 'rxjs';
import { AuthService, ROL_LABEL } from '../../core/services/auth.service';
import { getErrorMessage } from '../../core/utils/http-error';
import { openConfirm } from '../../shared/confirm-dialog/confirm-dialog.component';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Usuario } from '../../model/usuario';
import { UsuarioService } from '../../services/usuario.service';
import { PagedList } from '../../shared/paged-list';
import { FiltrosListadoComponent, SelectFiltro } from '../../shared/filtros-listado/filtros-listado.component';
import { RolService } from '../../services/rol.service';

// Solo ADMIN (el backend restringe /api/usuarios a ese rol)
@Component({
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    FiltrosListadoComponent,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    RouterLink,
    RouterOutlet
  ],
  selector: 'app-usuario',
  templateUrl: './usuario.component.html',
})
export class UsuarioComponent {
  private readonly usuarioService = inject(UsuarioService);
  // Paginación, búsqueda, filtros y orden en el servidor
  protected readonly list = new PagedList(this.usuarioService, { sort: 'nombreCompleto,asc', sortMap: { nombreRol: 'rol.nombre' } });
  private readonly $roles = toSignal(inject(RolService).findAll(), { initialValue: [] });
  protected readonly $filtros = computed<SelectFiltro[]>(() => [
    { key: 'idRol', label: 'Rol', options: this.$roles().map(r => ({ value: r.idRol, label: r.nombre })) },
    { key: 'estado', label: 'Estado', options: [{ value: 'ACTIVO', label: 'Activo' }, { value: 'INACTIVO', label: 'Inactivo' }] }
  ]);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);
  protected readonly rolLabel = ROL_LABEL;
  // El administrador no puede desactivarse ni eliminarse a sí mismo (el backend también lo valida)
  protected readonly $miCorreo = computed(() => this.authService.$session()?.correo ?? '');

  protected $usuarios = this.usuarioService.$dataChange;
  protected displayedColumns = ['nombreCompleto', 'correo', 'documento', 'nombreRol', 'activo', 'acciones'];

  constructor() {
    effect(() => {
      const message = this.usuarioService.$messageChange();
      if (message) {
        this.snackBar.open(message, 'OK', { duration: 2500, horizontalPosition: 'right', verticalPosition: 'top', panelClass: 'snack-ok' });
        untracked(() => this.usuarioService.setMessageChange(''));
      }
    });
  }

  cambiarEstado(u: Usuario) {
    const activar = !u.activo;
    openConfirm(this.dialog, {
      title: activar ? 'Activar usuario' : 'Desactivar usuario',
      message: activar
        ? `¿Activar la cuenta de "${u.nombreCompleto}"? Podrá volver a iniciar sesión.`
        : `¿Desactivar la cuenta de "${u.nombreCompleto}"? No podrá iniciar sesión, pero se conserva su historial.`
    }).pipe(filter(Boolean), switchMap(() => this.usuarioService.cambiarEstado(u.idUsuario, activar)))
      .subscribe({
        next: () => { this.usuarioService.requestReload(); this.notificar(activar ? 'Usuario activado' : 'Usuario desactivado'); },
        error: err => this.notificar(getErrorMessage(err), true)
      });
  }

  eliminar(u: Usuario) {
    openConfirm(this.dialog, {
      title: 'Eliminar usuario',
      message: `¿Eliminar a "${u.nombreCompleto}"? Esta acción no se puede deshacer. Si tiene supervisiones registradas, desactívelo en su lugar.`
    }).pipe(filter(Boolean), switchMap(() => this.usuarioService.delete(u.idUsuario)))
      .subscribe({
        next: () => { this.usuarioService.requestReload(); this.notificar('Usuario eliminado'); },
        error: err => this.notificar(getErrorMessage(err), true)
      });
  }

  private notificar(message: string, isError = false) {
    this.snackBar.open(message, 'OK', {
      duration: isError ? 4500 : 2500, horizontalPosition: 'right', verticalPosition: 'top',
      panelClass: isError ? 'snack-error' : 'snack-ok'
    });
  }
}
