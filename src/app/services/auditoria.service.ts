import { Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Auditoria } from '../model/auditoria';
import { GenericService } from './generic.service';

// Solo lectura: GET /api/auditoria/page (ADMIN). Los registros los genera el backend.
@Service()
export class AuditoriaService extends GenericService<Auditoria> {
    constructor() {
        super(`${environment.HOST}/auditoria`);
    }
}
