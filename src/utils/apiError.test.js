import { describe, it, expect } from 'vitest';
import { mensajeDeError } from './apiError';

const errorConCuerpo = (data) => ({ response: { data } });

describe('mensajeDeError', () => {
  it('devuelve el cuerpo cuando la API responde con texto', () => {
    const error = errorConCuerpo('Ya existe un departamento con ese nombre');
    expect(mensajeDeError(error, 'Error genérico')).toBe(
      'Ya existe un departamento con ese nombre',
    );
  });

  it('usa el texto por defecto cuando el cuerpo es solo espacios', () => {
    expect(mensajeDeError(errorConCuerpo('   '), 'Error genérico')).toBe('Error genérico');
  });

  it('usa el campo detail de un ProblemDetails', () => {
    const error = errorConCuerpo({
      title: 'Conflicto',
      detail: 'No se puede eliminar: hay registros asociados',
    });
    expect(mensajeDeError(error, 'Error genérico')).toBe(
      'No se puede eliminar: hay registros asociados',
    );
  });

  it('cae al campo title cuando no hay detail', () => {
    const error = errorConCuerpo({ title: 'Solicitud inválida', detail: '  ' });
    expect(mensajeDeError(error, 'Error genérico')).toBe('Solicitud inválida');
  });

  it('devuelve el texto por defecto cuando el error es undefined', () => {
    expect(mensajeDeError(undefined, 'Error genérico')).toBe('Error genérico');
  });

  it('devuelve el texto por defecto cuando no hay response', () => {
    expect(mensajeDeError(new Error('Network Error'), 'Error genérico')).toBe(
      'Error genérico',
    );
  });

  it('devuelve el texto por defecto cuando el objeto no trae detail ni title', () => {
    const error = errorConCuerpo({ errors: { Name: ['Requerido'] } });
    expect(mensajeDeError(error, 'Error genérico')).toBe('Error genérico');
  });
});
