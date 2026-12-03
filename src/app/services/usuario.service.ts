import { Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Usuario } from '../model/usuario';
import { GenericService } from './generic.service';

@Service()
export class UsuarioService extends GenericService<Usuario> {
    constructor() {
        super(`${environment.HOST}/usuarios`);
    }

    // Activar o desactivar la cuenta: PATCH /api/usuarios/{id}/estado?activo=
    cambiarEstado(id: number, activo: boolean) {
        return this.http.patch<Usuario>(`${this.url}/${id}/estado`, null, { params: { activo } });
    }
}
