import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { getErrorMessage } from '../../../core/utils/http-error';
import { Rol, RolRequest } from '../../../model/rol';
import { RolService } from '../../../services/rol.service';

// Crear o editar un rol. En los roles del sistema solo se edita la descripción.
@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  selector: 'app-rol-dialog',
  templateUrl: './rol-dialog.component.html',
})
export class RolDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<RolDialogComponent>);
  private readonly rolService = inject(RolService);
  private readonly snackBar = inject(MatSnackBar);
  protected readonly data = inject<Rol | null>(MAT_DIALOG_DATA);

  protected form = new FormGroup({
    nombre: new FormControl<string>({ value: this.data?.nombre ?? '', disabled: !!this.data?.sistema },
      [Validators.required, Validators.pattern(/^[A-Z_]{3,50}$/)]),
    descripcion: new FormControl<string>(this.data?.descripcion ?? '', [Validators.maxLength(200)])
  });

  // Convierte lo que se escribe a mayúsculas con guion bajo (formato de rol de Spring Security)
  normalizar() {
    const c = this.form.controls.nombre;
    c.setValue((c.value ?? '').toUpperCase().replace(/[^A-Z_]/g, '_'), { emitEvent: false });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const datos: RolRequest = { nombre: v.nombre!, descripcion: v.descripcion || null };
    const peticion = this.data ? this.rolService.update(this.data.idRol, datos) : this.rolService.save(datos);
    peticion.subscribe({
      next: rol => this.dialogRef.close(rol),
      error: err => this.snackBar.open(getErrorMessage(err), 'OK', { duration: 4500, panelClass: 'snack-error' })
    });
  }
}
