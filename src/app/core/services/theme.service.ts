import { DOCUMENT } from '@angular/common';
import { Service, effect, inject, signal } from '@angular/core';

export type Tema = 'claro' | 'oscuro';

const CLAVE = 'sisco-tema';

// Tema claro/oscuro de la aplicación. Parte de la preferencia del sistema operativo
// (prefers-color-scheme) y recuerda la elección del usuario en el navegador.
@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly $tema = signal<Tema>(this.temaInicial());

  constructor() {
    // Aplica la clase en <html>: Angular Material y las variables --fd-* cambian juntos
    effect(() => {
      const oscuro = this.$tema() === 'oscuro';
      this.document.documentElement.classList.toggle('theme-dark', oscuro);
      try {
        localStorage.setItem(CLAVE, this.$tema());
      } catch {
        // almacenamiento no disponible (modo privado): el tema solo dura la sesión
      }
    });
  }

  alternar() {
    this.$tema.update(t => (t === 'oscuro' ? 'claro' : 'oscuro'));
  }

  private temaInicial(): Tema {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado === 'claro' || guardado === 'oscuro') return guardado;
    } catch {
      // sin acceso al almacenamiento
    }
    return this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
  }
}
