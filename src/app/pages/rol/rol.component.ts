import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { filter, finalize, switchMap } from 'rxjs';
import { ROL_LABEL } from '../../core/services/auth.service';
import { getErrorMessage } from '../../core/utils/http-error';
import { Rol } from '../../model/rol';
import { RolService } from '../../services/rol.service';
import { openConfirm } from '../../shared/confirm-dialog/confirm-dialog.component';
import { RolDialogComponent } from './rol-dialog/rol-dialog.component';

// Administración de roles (solo ADMIN): crear, editar y eliminar; la asignación se hace al editar cada usuario
@Component({
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule, MatTooltipModule, RouterLink],
  selector: 'app-rol',
  templateUrl: './rol.component.html',
})
export class RolComponent {
  private readonly rolService = inject(RolService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly rolLabel = ROL_LABEL;
  protected $roles = signal<Rol[]>([]);
  protected $cargando = signal(true);
  protected displayedColumns = ['nombre', 'descripcion', 'usuarios', 'tipo', 'acciones'];

  constructor() {
    this.cargar();
  }

  private cargar() {
    this.$cargando.set(true);
    this.rolService.findAll().pipe(finalize(() => this.$cargando.set(false))).subscribe({
      next: roles => this.$roles.set(roles),
      error: err => this.notificar(getErrorMessage(err), true)
    });
  }

  abrir(rol?: Rol) {
    this.dialog.open(RolDialogComponent, { data: rol ?? null, width: '520px', maxWidth: '95vw' })
      .afterClosed().pipe(filter(Boolean))
      .subscribe(() => { this.cargar(); this.notificar(rol ? 'Rol actualizado' : 'Rol creado'); });
  }

  eliminar(rol: Rol) {
    openConfirm(this.dialog, { title: 'Eliminar rol', message: `¿Eliminar el rol "${rol.nombre}"? Esta acción no se puede deshacer.` })
      .pipe(filter(Boolean), switchMap(() => this.rolService.delete(rol.idRol)))
      .subscribe({
        next: () => { this.cargar(); this.notificar('Rol eliminado'); },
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
