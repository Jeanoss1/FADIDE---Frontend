import { Service } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CalculoMora, Penalidad } from '../model/penalidad';
import { GenericService } from './generic.service';

@Service()
export class PenalidadService extends GenericService<Penalidad> {
    constructor() {
        super(`${environment.HOST}/penalidades`);
    }

    // GET /penalidades/calcular-mora?idContrato=&diasAtraso=
    calcularMora(idContrato: number, diasAtraso: number) {
        const params = new HttpParams().set('idContrato', idContrato).set('diasAtraso', diasAtraso);
        return this.http.get<CalculoMora>(`${this.url}/calcular-mora`, { params });
    }
}
