import { describe, it, expect } from 'vitest';
import { filtrarPlanillas, estadoDePlanilla } from './payrollFilter';

const planillas = [
  { payrollId: 12, payrollType: 'Quincenal', payrollDescription: 'Primera quincena', status: 'Borrador' },
  { payrollId: 105, payrollType: 'Mensual', payrollDescription: 'Diciembre', status: 'Pagada' },
  { payrollId: 7, payrollType: 'Mensual', payrollDescription: null, status: 'Anulada' },
];

describe('estadoDePlanilla', () => {
  it('usa Borrador cuando la planilla no trae estado', () => {
    expect(estadoDePlanilla({ payrollId: 1 })).toBe('Borrador');
  });

  it('devuelve el estado tal cual cuando viene', () => {
    expect(estadoDePlanilla({ status: 'Aprobada' })).toBe('Aprobada');
  });

  it('no falla con un valor nulo', () => {
    expect(estadoDePlanilla(null)).toBe('Borrador');
  });
});

describe('filtrarPlanillas', () => {
  it('sin texto ni estado devuelve todas', () => {
    expect(filtrarPlanillas(planillas)).toHaveLength(3);
  });

  it('busca por código numérico como texto (coincidencia parcial)', () => {
    const r = filtrarPlanillas(planillas, { search: '10' });
    expect(r.map((p) => p.payrollId)).toEqual([105]);
  });

  it('el código exacto también encuentra la planilla', () => {
    const r = filtrarPlanillas(planillas, { search: '7' });
    expect(r.map((p) => p.payrollId)).toEqual([7]);
  });

  it('ignora mayúsculas y espacios alrededor del texto', () => {
    const r = filtrarPlanillas(planillas, { search: '  DICIEMBRE  ' });
    expect(r.map((p) => p.payrollId)).toEqual([105]);
  });

  it('busca también por tipo y por estado', () => {
    expect(filtrarPlanillas(planillas, { search: 'mensual' })).toHaveLength(2);
    expect(filtrarPlanillas(planillas, { search: 'anulada' }).map((p) => p.payrollId)).toEqual([7]);
  });

  it('descripción nula no rompe la búsqueda', () => {
    expect(() => filtrarPlanillas(planillas, { search: 'zzz' })).not.toThrow();
    expect(filtrarPlanillas(planillas, { search: 'zzz' })).toEqual([]);
  });

  it('filtra por estado', () => {
    const r = filtrarPlanillas(planillas, { estado: 'Pagada' });
    expect(r.map((p) => p.payrollId)).toEqual([105]);
  });

  it('una planilla sin estado cuenta como Borrador al filtrar', () => {
    const sinEstado = [{ payrollId: 3, payrollType: 'X', payrollDescription: 'Y' }];
    expect(filtrarPlanillas(sinEstado, { estado: 'Borrador' })).toHaveLength(1);
    expect(filtrarPlanillas(sinEstado, { estado: 'Pagada' })).toHaveLength(0);
  });

  it('combina estado y texto', () => {
    expect(filtrarPlanillas(planillas, { search: 'mensual', estado: 'Pagada' })).toHaveLength(1);
    expect(filtrarPlanillas(planillas, { search: 'mensual', estado: 'Borrador' })).toHaveLength(0);
  });

  it('lista vacía o nula devuelve lista vacía', () => {
    expect(filtrarPlanillas([], { search: 'a' })).toEqual([]);
    expect(filtrarPlanillas(null, { search: 'a' })).toEqual([]);
  });
});
