import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { LandingComponent } from './pages/public/landing/landing.component';
import { LoginComponent } from './pages/public/login/login.component';
import { RegisterComponent } from './pages/public/register/register.component';
import { LayoutComponent } from './pages/layout/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ClienteComponent } from './pages/cliente/cliente.component';
import { ContratistaComponent } from './pages/contratista/contratista.component';
import { ContratistaEditComponent } from './pages/contratista/contratista-edit/contratista-edit.component';
import { ProyectoComponent } from './pages/proyecto/proyecto.component';
import { LicenciaComponent } from './pages/licencia/licencia.component';
import { LicenciaEditComponent } from './pages/licencia/licencia-edit/licencia-edit.component';
import { ContratoComponent } from './pages/contrato/contrato.component';
import { ContratoEditComponent } from './pages/contrato/contrato-edit/contrato-edit.component';
import { ContratoDetailComponent } from './pages/contrato/contrato-detail/contrato-detail.component';
import { SupervisionComponent } from './pages/supervision/supervision.component';
import { SupervisionEditComponent } from './pages/supervision/supervision-edit/supervision-edit.component';
import { SupervisionDetailComponent } from './pages/supervision/supervision-detail/supervision-detail.component';
import { PagoComponent } from './pages/pago/pago.component';
import { PagoEditComponent } from './pages/pago/pago-edit/pago-edit.component';
import { PenalidadComponent } from './pages/penalidad/penalidad.component';
import { PenalidadEditComponent } from './pages/penalidad/penalidad-edit/penalidad-edit.component';
import { UsuarioComponent } from './pages/usuario/usuario.component';
import { UsuarioEditComponent } from './pages/usuario/usuario-edit/usuario-edit.component';
import { RolComponent } from './pages/rol/rol.component';
import { AuditoriaComponent } from './pages/auditoria/auditoria.component';
import { ForbiddenComponent } from './pages/forbidden/forbidden.component';
import { MiObraComponent } from './pages/portal/mi-obra/mi-obra.component';
import { ReporteComponent } from './pages/reporte/reporte.component';

const STAFF = ['ADMIN', 'GESTOR', 'SUPERVISOR'];
const GESTION = ['ADMIN', 'GESTOR'];
const CAMPO = ['ADMIN', 'SUPERVISOR'];

export const routes: Routes = [
    { path: '', component: LandingComponent, title: 'SISCO | FADIDE' },
    { path: 'login', component: LoginComponent, canActivate: [guestGuard], title: 'Iniciar sesión | SISCO' },
    { path: 'register', component: RegisterComponent, canActivate: [guestGuard], title: 'Registrarse | SISCO' },
    {
        path: 'portal', component: MiObraComponent, canActivate: [authGuard, roleGuard],
        data: { roles: ['CLIENTE'] }, title: 'Mi Obra | SISCO'
    },
    {
        path: 'pages', component: LayoutComponent, canActivate: [authGuard, roleGuard], data: { roles: STAFF },
        canActivateChild: [roleGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent, title: 'Dashboard | SISCO' },
            // Cliente y Obra: el registro y la edición se hacen en un modal (MatDialog), sin rutas hijas
            { path: 'cliente', component: ClienteComponent, title: 'Clientes | SISCO' },
            {
                path: 'contratista', component: ContratistaComponent, title: 'Contratistas | SISCO',
                children: [
                    { path: 'new', component: ContratistaEditComponent, data: { roles: GESTION } },
                    { path: 'edit/:id', component: ContratistaEditComponent, data: { roles: GESTION } }
                ]
            },
            { path: 'proyecto', component: ProyectoComponent, title: 'Obras | SISCO' },
            {
                path: 'licencia', component: LicenciaComponent, data: { roles: GESTION }, title: 'Licencias | SISCO',
                children: [
                    { path: 'new', component: LicenciaEditComponent, data: { roles: GESTION } },
                    { path: 'edit/:id', component: LicenciaEditComponent, data: { roles: GESTION } }
                ]
            },
            {
                path: 'contrato', component: ContratoComponent, data: { roles: GESTION }, title: 'Contratos | SISCO',
                children: [
                    { path: 'new', component: ContratoEditComponent, data: { roles: GESTION } }
                ]
            },
            { path: 'contrato/detail/:id', component: ContratoDetailComponent, data: { roles: GESTION }, title: 'Detalle del contrato | SISCO' },
            {
                path: 'supervision', component: SupervisionComponent, data: { roles: CAMPO }, title: 'Supervisión | SISCO',
                children: [
                    { path: 'new', component: SupervisionEditComponent, data: { roles: CAMPO } },
                    { path: 'edit/:id', component: SupervisionEditComponent, data: { roles: CAMPO } }
                ]
            },
            { path: 'supervision/detail/:id', component: SupervisionDetailComponent, data: { roles: CAMPO }, title: 'Bitácora | SISCO' },
            {
                path: 'pago', component: PagoComponent, data: { roles: GESTION }, title: 'Pagos | SISCO',
                children: [
                    { path: 'new', component: PagoEditComponent, data: { roles: GESTION } }
                ]
            },
            {
                path: 'penalidad', component: PenalidadComponent, data: { roles: GESTION }, title: 'Penalidades | SISCO',
                children: [
                    { path: 'new', component: PenalidadEditComponent, data: { roles: GESTION } }
                ]
            },
            {
                path: 'usuario', component: UsuarioComponent, data: { roles: ['ADMIN'] }, title: 'Usuarios | SISCO',
                children: [
                    { path: 'new', component: UsuarioEditComponent },
                    { path: 'edit/:id', component: UsuarioEditComponent }
                ]
            },
            { path: 'rol', component: RolComponent, data: { roles: ['ADMIN'] }, title: 'Roles | SISCO' },
            { path: 'auditoria', component: AuditoriaComponent, data: { roles: ['ADMIN'] }, title: 'Auditoría | SISCO' },
            { path: 'reporte', component: ReporteComponent, title: 'Reportes | SISCO' },
            { path: 'forbidden', component: ForbiddenComponent, title: 'Acceso denegado | SISCO' },
        ]
    },
    { path: '**', redirectTo: '' }
];
