import { Component, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    // Usa la variante "outlined" de Material Icons en todos los <mat-icon>
    inject(MatIconRegistry).setDefaultFontSetClass('material-icons-outlined');
    // Aplica el tema guardado (claro/oscuro) desde la primera pantalla
    inject(ThemeService);
  }
}
