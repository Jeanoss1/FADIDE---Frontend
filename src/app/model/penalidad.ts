export const ESTADOS_PENALIDAD = ['APLICADA', 'CONDONADA', 'PAGADA'];

// MORA: atraso calculado con la fórmula del reglamento de la Ley N.° 32069; OTRA: penalidad de las bases en UIT
export const TIPOS_PENALIDAD = [
    { valor: 'MORA', etiqueta: 'Por mora (atraso)' },
    { valor: 'OTRA', etiqueta: 'Otra penalidad (UIT)' }
];

export class Penalidad {
    idPenalidad: number;
    tipo: string;
    diasAtraso: number | null;
    montoUit: number;
    montoSoles: number;
    fechaAplicacion: string;
    motivo: string;
    estado: string;
    idContrato: number;
}

// Vista previa del cálculo de la penalidad por mora
export class CalculoMora {
    montoVigente: number;
    plazoDias: number;
    factorF: number;
    penalidadDiaria: number;
    diasAtraso: number;
    penalidadCalculada: number;
    moraAcumulada: number;
    tope: number;
    penalidadAplicable: number;
    equivalenteUit: number;
    topeAlcanzado: boolean;
}
