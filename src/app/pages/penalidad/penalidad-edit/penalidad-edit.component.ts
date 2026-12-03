import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { catchError, debounceTime, merge, of, switchMap, tap } from 'rxjs';
import { today } from '../../../core/utils/dates';
import { getErrorMessage } from '../../../core/utils/http-error';
import { CalculoMora, ESTADOS_PENALIDAD, TIPOS_PENALIDAD } from '../../../model/penalidad';
import { ContratoService } from '../../../services/contrato.service';
import { PenalidadService } from '../../../services/penalidad.service';
import { EstadoLabelPipe } from '../../../shared/estado.pipe';
import { AppValidators, errorMessage } from '../../../shared/validators';

// El backend solo permite registrar penalidades (GET y POST)
@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    RouterLink,
    EstadoLabelPipe,
    DecimalPipe
  ],
  selector: 'app-penalidad-edit',
  templateUrl: './penalidad-edit.component.html',
})
export class PenalidadEditComponent {
  private readonly router = inject(Router);
  private readonly penalidadService = inject(PenalidadService);
  private readonly snackBar = inject(MatSnackBar);

  protected estados = ESTADOS_PENALIDAD;
  protected tipos = TIPOS_PENALIDAD;
  // Vista previa del cálculo de la mora que devuelve el backend
  protected $calculo = signal<CalculoMora | null>(null);
  protected $errorCalculo = signal<string>('');
  protected $contratos = toSignal(inject(ContratoService).findAll(), { initialValue: [] });
  protected errorMessage = errorMessage;

  protected $form = signal(new FormGroup({
    tipo: new FormControl<string>('MORA', { nonNullable: true }),
    idContrato: new FormControl<number | null>(null, [Validators.required]),
    // Mora: días de atraso; el monto lo calcula el backend con la fórmula del reglamento
    diasAtraso: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(3650)]),
    // Otras penalidades: igual que el DTO, mayor que cero, hasta 6 enteros y 4 decimales
    montoUit: new FormControl<number | null>({ value: null, disabled: true }, [Validators.required, Validators.min(0.0001), Validators.max(999999.9999)]),
    fechaAplicacion: new FormControl<string>(today(), [Validators.required]),
    motivo: new FormControl<string>('', [Validators.required, AppValidators.notBlank, Validators.minLength(5), Validators.maxLength(255)]),
    estado: new FormControl<string>('APLICADA')
  }));

  constructor() {
    const form = this.$form();
    const c = form.controls;
    // Habilita el campo que corresponde al tipo de penalidad
    c.tipo.valueChanges.pipe(takeUntilDestroyed()).subscribe(tipo => {
      if (tipo === 'MORA') {
        c.diasAtraso.enable();
        c.montoUit.disable();
      } else {
        c.diasAtraso.disable();
        c.montoUit.enable();
        this.$calculo.set(null);
      }
    });
    // Recalcula la mora en el backend al cambiar el contrato o los días de atraso
    merge(c.idContrato.valueChanges, c.diasAtraso.valueChanges, c.tipo.valueChanges).pipe(
      debounceTime(300),
      switchMap(() => {
        const v = form.getRawValue();
        if (v.tipo !== 'MORA' || !v.idContrato || !v.diasAtraso || c.diasAtraso.invalid) {
          return of(null);
        }
        return this.penalidadService.calcularMora(v.idContrato, v.diasAtraso).pipe(
          catchError(err => {
            this.$errorCalculo.set(getErrorMessage(err));
            return of(null);
          })
        );
      }),
      takeUntilDestroyed()
    ).subscribe(calculo => {
      if (calculo) {
        this.$errorCalculo.set('');
      }
      this.$calculo.set(calculo);
    });
  }

  save() {
    const form = this.$form();
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    this.penalidadService.save(form.value).pipe(
      // Escenario con recarga: el listado vuelve a pedir su página actual al backend
      tap(() => this.penalidadService.requestReload()),
      tap(() => this.penalidadService.setMessageChange('Penalidad aplicada'))
    ).subscribe({
      next: () => this.router.navigate(['/pages/penalidad']),
      error: err => this.snackBar.open(getErrorMessage(err), 'OK', { duration: 4000, panelClass: 'snack-error' })
    });
  }
}
