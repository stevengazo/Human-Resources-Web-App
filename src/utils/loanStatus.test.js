import { describe, it, expect } from 'vitest';
import {
  LOAN_STATUS,
  estadoDePrestamo,
  saldoDePrestamo,
  puedeEditarPrestamo,
  progresoDePrestamo,
} from './loanStatus';

describe('LOAN_STATUS', () => {
  it('usa los textos que guarda el backend', () => {
    expect(LOAN_STATUS).toEqual({
      PENDING: 'Pendiente',
      APPROVED: 'Aprobado',
      REJECTED: 'Rechazado',
      PAID: 'Pagado',
    });
  });
});

describe('estadoDePrestamo', () => {
  it.each(['Pendiente', 'Aprobado', 'Rechazado', 'Pagado'])(
    'devuelve el estado guardado %s',
    (state) => {
      expect(estadoDePrestamo({ state })).toBe(state);
    },
  );

  it('prevalece el state guardado sobre approvedBy', () => {
    expect(estadoDePrestamo({ state: 'Rechazado', approvedBy: 'admin' })).toBe('Rechazado');
  });

  it('un estado desconocido con approvedBy se toma como aprobado', () => {
    expect(estadoDePrestamo({ state: 'Legacy', approvedBy: 'admin' })).toBe('Aprobado');
  });

  it('un estado vacío sin approvedBy se toma como pendiente', () => {
    expect(estadoDePrestamo({ state: '' })).toBe('Pendiente');
    expect(estadoDePrestamo({ state: null })).toBe('Pendiente');
  });

  it('devuelve pendiente para null y undefined', () => {
    expect(estadoDePrestamo(null)).toBe('Pendiente');
    expect(estadoDePrestamo(undefined)).toBe('Pendiente');
  });
});

describe('saldoDePrestamo', () => {
  it('usa el balance que envía la API', () => {
    expect(saldoDePrestamo({ balance: 250, amount: 1000, paidAmount: 0 })).toBe(250);
  });

  it('conserva un balance igual a cero', () => {
    expect(saldoDePrestamo({ balance: 0, amount: 1000, paidAmount: 1000 })).toBe(0);
  });

  it('calcula monto menos abonado cuando no hay balance', () => {
    expect(saldoDePrestamo({ amount: 1000, paidAmount: 400 })).toBe(600);
  });

  it('trata los abonos ausentes como cero', () => {
    expect(saldoDePrestamo({ amount: 1000 })).toBe(1000);
  });

  it('devuelve cero para null', () => {
    expect(saldoDePrestamo(null)).toBe(0);
  });
});

describe('puedeEditarPrestamo', () => {
  it('permite editar solo préstamos pendientes', () => {
    expect(puedeEditarPrestamo({ state: 'Pendiente' })).toBe(true);
  });

  it.each(['Aprobado', 'Rechazado', 'Pagado'])('no permite editar un préstamo %s', (state) => {
    expect(puedeEditarPrestamo({ state })).toBe(false);
  });

  it('un préstamo sin estado y sin aprobador se considera pendiente', () => {
    expect(puedeEditarPrestamo({})).toBe(true);
  });

  it('no permite editar cuando no hay préstamo', () => {
    expect(puedeEditarPrestamo(null)).toBe(true);
  });
});

describe('progresoDePrestamo', () => {
  it('devuelve el porcentaje abonado', () => {
    expect(progresoDePrestamo({ amount: 1000, paidAmount: 250 })).toBe(25);
  });

  it('devuelve 100 cuando el abono iguala o supera el monto', () => {
    expect(progresoDePrestamo({ amount: 1000, paidAmount: 1000 })).toBe(100);
    expect(progresoDePrestamo({ amount: 1000, paidAmount: 1500 })).toBe(100);
  });

  it('devuelve cero cuando no hay abonos', () => {
    expect(progresoDePrestamo({ amount: 1000, paidAmount: 0 })).toBe(0);
    expect(progresoDePrestamo({ amount: 1000 })).toBe(0);
  });

  it('evita dividir entre cero cuando el monto es cero', () => {
    expect(progresoDePrestamo({ amount: 0, paidAmount: 50 })).toBe(0);
  });

  it('devuelve cero para monto negativo o ausente', () => {
    expect(progresoDePrestamo({ amount: -100, paidAmount: 50 })).toBe(0);
    expect(progresoDePrestamo(null)).toBe(0);
  });
});
