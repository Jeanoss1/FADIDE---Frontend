import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { tap } from 'rxjs';
import { ROL_LABEL } from '../../../core/services/auth.service';
import { getErrorMessage } from '../../../core/utils/http-error';
import { UsuarioRequest } from '../../../model/usuario';
import { RolService } from '../../../services/rol.service';
import { UsuarioService } from '../../../services/usuario.service';

// Crear (/pages/usuario/new) y editar (/pages/usuario/edit/:id) usuarios, incluida la asignación de rol
@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    RouterLink
  ],
  selector: 'app-usuario-edit',
  templateUrl: './usuario-edit.component.html',
})
export class UsuarioEditComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);

  protected rolLabel = ROL_LABEL;
  protected $roles = toSignal(inject(RolService).findAll(), { initialValue: [] });
  protected $hidePassword = signal(true);

  private readonly $params = toSignal(this.route.params, { initialValue: {} as Record<string, string> });
  protected $id = computed(() => Number(this.$params()['id']) || null);
  protected $isEdit = computed(() => this.$id() !== null);

  protected $form = signal(new FormGroup({
    nombreCompleto: new FormControl<string>('', [Validators.required, Validators.maxLength(150)]),
    correo: new FormControl<string>('', [Validators.required, Validators.email, Validators.maxLength(100)]),
    documento: new FormControl<string>('', [Validators.required, Validators.pattern(/^\d{8,20}$/)]),
    password: new FormControl<string>('', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]),
    idRol: new FormControl<number | null>(null, [Validators.required])
  }));

  constructor() {
    // En edición se cargan los datos y la contraseña pasa a ser opcional
    effect(() => {
      const id = this.$id();
      const form = this.$form();
      const password = form.controls.password;
      if (!id) {
        password.setValidators([Validators.required, Validators.minLength(8), Validators.maxLength(72)]);
        password.updateValueAndValidity();
        return;
      }
      password.setValidators([Validators.minLength(8), Validators.maxLength(72)]);
      password.updateValueAndValidity();
      this.usuarioService.findById(id).subscribe({
        next: u => form.patchValue({ nombreCompleto: u.nombreCompleto, correo: u.correo, documento: u.documento, idRol: u.idRol, password: '' }),
        error: err => this.snackBar.open(getErrorMessage(err), 'OK', { duration: 4000, panelClass: 'snack-error' })
      });
    });
  }

  save() {
    const form = this.$form();
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    const valor = form.getRawValue();
    const datos: UsuarioRequest = {
      nombreCompleto: valor.nombreCompleto!, correo: valor.correo!, documento: valor.documento!,
      idRol: valor.idRol!, password: valor.password ? valor.password : null
    };
    const id = this.$id();
    const peticion = id ? this.usuarioService.update(id, datos) : this.usuarioService.save(datos);

    peticion.pipe(
      // Escenario con recarga: el listado vuelve a pedir su página actual al backend
      tap(() => this.usuarioService.requestReload()),
      tap(() => this.usuarioService.setMessageChange(id ? 'Usuario actualizado' : 'Usuario creado'))
    ).subscribe({
      next: () => this.router.navigate(['/pages/usuario']),
      error: err => this.snackBar.open(getErrorMessage(err), 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }
}
