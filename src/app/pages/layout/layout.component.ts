import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthService, ROL_LABEL } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { RolNombre } from '../../model/rol';
import { NotificacionesComponent } from '../../shared/notificaciones/notificaciones.component';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles: RolNombre[];
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

// Matriz de acceso por rol: ADMIN ve todo; GESTOR la gestión contractual y financiera;
// SUPERVISOR el trabajo de campo y la consulta de clientes, contratistas y obras.
const ALL: RolNombre[] = ['ADMIN', 'GESTOR', 'SUPERVISOR'];
const GESTION: RolNombre[] = ['ADMIN', 'GESTOR'];
const CAMPO: RolNombre[] = ['ADMIN', 'SUPERVISOR'];

// Menú agrupado como en el prototipo: Entidades, Campo y Administración
const MENU: MenuSection[] = [
  {
    title: 'General',
    items: [
      { label: 'Dashboard', icon: 'space_dashboard', route: '/pages/dashboard', roles: ALL },
      { label: 'Reportes', icon: 'summarize', route: '/pages/reporte', roles: ALL },
    ],
  },
  {
    title: 'Entidades',
    items: [
      { label: 'Clientes', icon: 'groups', route: '/pages/cliente', roles: ALL },
      { label: 'Contratistas', icon: 'engineering', route: '/pages/contratista', roles: ALL },
      { label: 'Licencias', icon: 'description', route: '/pages/licencia', roles: GESTION },
      { label: 'Obras', icon: 'apartment', route: '/pages/proyecto', roles: ALL },
      { label: 'Contratos', icon: 'assignment', route: '/pages/contrato', roles: GESTION },
    ],
  },
  {
    title: 'Campo',
    items: [{ label: 'Supervisión', icon: 'fact_check', route: '/pages/supervision', roles: CAMPO }],
  },
  {
    title: 'Administración',
    items: [
      { label: 'Pagos', icon: 'payments', route: '/pages/pago', roles: GESTION },
      { label: 'Penalidades', icon: 'report_problem', route: '/pages/penalidad', roles: GESTION },
      { label: 'Usuarios', icon: 'manage_accounts', route: '/pages/usuario', roles: ['ADMIN'] },
      { label: 'Roles', icon: 'admin_panel_settings', route: '/pages/rol', roles: ['ADMIN'] },
      { label: 'Auditoría', icon: 'history', route: '/pages/auditoria', roles: ['ADMIN'] },
    ],
  },
];

@Component({
  imports: [
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatToolbarModule,
    MatTooltipModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    NotificacionesComponent
  ],
  selector: 'app-layout',
  styleUrl: './layout.component.css',
  templateUrl: './layout.component.html',
})
export class LayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly breakpoint = inject(BreakpointObserver);
  private readonly themeService = inject(ThemeService);

  // Tema claro/oscuro (requisito de diseño accesible)
  protected $oscuro = computed(() => this.themeService.$tema() === 'oscuro');

  protected $session = this.authService.$session;
  // Comprobante de sesión: true cuando el backend confirmó el token; y su fecha de expiración
  protected $verified = this.authService.$verified;
  protected $expiresAt = this.authService.$expiresAt;
  protected $isMobile = toSignal(
    this.breakpoint.observe('(max-width: 960px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  protected $menu = computed(() => {
    const rol = this.authService.$rol();
    return MENU
      .map(section => ({ ...section, items: section.items.filter(i => i.roles.includes(rol)) }))
      .filter(section => section.items.length > 0);
  });

  protected $initials = computed(() => {
    const name = this.$session()?.nombreCompleto ?? '';
    return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
  });

  protected $rolLabel = computed(() => {
    const rol = this.authService.$rol();
    return rol ? ROL_LABEL[rol] : '';
  });

  alternarTema() {
    this.themeService.alternar();
  }

  logout() {
    this.authService.logout();
  }
}
