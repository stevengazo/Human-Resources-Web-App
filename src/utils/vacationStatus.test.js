import { describe, it, expect } from 'vitest';
import { VACATION_STATUS, estadoDeVacacion, diasDeVacacion } from './vacationStatus';

describe('VACATION_STATUS', () => {
  it('usa los textos que guarda el backend', () => {
    expect(VACATION_STATUS).toEqual({
      PENDING: 'Pendiente',
      APPROVED: 'Aprobada',
      REJECTED: 'Rechazada',
    });
  });
});

describe('estadoDeVacacion', () => {
  it.each(['Pendiente', 'Aprobada', 'Rechazada'])('devuelve el estado guardado %s', (status) => {
    expect(estadoDeVacacion({ status })).toBe(status);
  });

  it('prevalece el status guardado sobre approvedBy', () => {
    expect(estadoDeVacacion({ status: 'Rechazada', approvedBy: 'admin' })).toBe('Rechazada');
  });

  it('un estado desconocido con approvedBy se toma como aprobada', () => {
    expect(estadoDeVacacion({ status: 'Legacy', approvedBy: 'admin' })).toBe('Aprobada');
  });

  it('un estado desconocido sin approvedBy se toma como pendiente', () => {
    expect(estadoDeVacacion({ status: 'Legacy' })).toBe('Pendiente');
    expect(estadoDeVacacion({})).toBe('Pendiente');
  });

  it('devuelve pendiente para null y undefined', () => {
    expect(estadoDeVacacion(null)).toBe('Pendiente');
    expect(estadoDeVacacion(undefined)).toBe('Pendiente');
  });
});

describe('diasDeVacacion', () => {
  it('cuenta un solo día cuando inicio y fin coinciden', () => {
    expect(diasDeVacacion({ startDate: '2026-03-10', endDate: '2026-03-10' })).toBe(1);
  });

  it('incluye ambos extremos del rango', () => {
    expect(diasDeVacacion({ startDate: '2026-03-01', endDate: '2026-03-05' })).toBe(5);
  });

  it('cuenta días naturales cruzando un mes', () => {
    expect(diasDeVacacion({ startDate: '2026-02-27', endDate: '2026-03-02' })).toBe(4);
  });

  it('usa el inicio como fin cuando no hay endDate', () => {
    expect(diasDeVacacion({ startDate: '2026-03-10' })).toBe(1);
    expect(diasDeVacacion({ startDate: '2026-03-10', endDate: null })).toBe(1);
  });

  it('devuelve cero cuando el fin es anterior al inicio', () => {
    expect(diasDeVacacion({ startDate: '2026-03-10', endDate: '2026-03-05' })).toBe(0);
  });

  it('devuelve cero cuando una fecha no es válida', () => {
    expect(diasDeVacacion({ startDate: 'no-es-fecha', endDate: '2026-03-05' })).toBe(0);
  });

  it('devuelve cero cuando no hay solicitud', () => {
    expect(diasDeVacacion(null)).toBe(0);
    expect(diasDeVacacion(undefined)).toBe(0);
  });

  // Regresión: new Date(null) es 1970-01-01 (válida) y antes devolvía 1.
  it('devuelve cero cuando la fecha de inicio es null', () => {
    expect(diasDeVacacion({ startDate: null, endDate: '2026-01-05' })).toBe(0);
  });
});
