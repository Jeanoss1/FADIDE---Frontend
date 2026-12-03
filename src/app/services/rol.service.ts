import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Rol, RolRequest } from '../model/rol';

// Administración de roles (solo ADMIN)
@Service()
export class RolService {
    protected url: string = `${environment.HOST}/roles`;
    private readonly http = inject(HttpClient);

    findAll() {
        return this.http.get<Rol[]>(this.url);
    }

    save(rol: RolRequest) {
        return this.http.post<Rol>(this.url, rol);
    }

    update(id: number, rol: RolRequest) {
        return this.http.put<Rol>(`${this.url}/${id}`, rol);
    }

    delete(id: number) {
        return this.http.delete(`${this.url}/${id}`);
    }
}
