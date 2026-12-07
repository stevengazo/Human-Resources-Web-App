import { describe, it, expect } from 'vitest';
import { clasificarRespuestaDeError } from './httpErrors';

const errorCon = (status, data) => ({ response: { status, data } });

describe('clasificarRespuestaDeError', () => {
  it('un 403 es prohibido, aunque traiga cuerpo', () => {
    expect(clasificarRespuestaDeError(errorCon(403, 'Sin permiso'))).toBe('prohibido');
    expect(clasificarRespuestaDeError(errorCon(403, undefined))).toBe('prohibido');
  });

  it('un 409 con el aviso de empresa cambiada es empresa-cambiada', () => {
    const data =
      'La empresa activa cambió en otra pestaña o dispositivo. Recarga la página.';
    expect(clasificarRespuestaDeError(errorCon(409, data))).toBe('empresa-cambiada');
  });

  it('tolera espacios al inicio del cuerpo', () => {
    expect(
      clasificarRespuestaDeError(errorCon(409, '  La empresa activa cambió en otra pestaña')),
    ).toBe('empresa-cambiada');
  });

  it('un 409 con otro mensaje (restricción de base de datos) es otro', () => {
    expect(
      clasificarRespuestaDeError(errorCon(409, 'Ya existe un departamento con ese nombre')),
    ).toBe('otro');
  });

  it('un 409 con el aviso pero en objeto (ProblemDetails) no se toma como empresa cambiada', () => {
    expect(
      clasificarRespuestaDeError(errorCon(409, { detail: 'La empresa activa cambió' })),
    ).toBe('otro');
  });

  it('el aviso de empresa cambiada solo cuenta con estado 409', () => {
    expect(
      clasificarRespuestaDeError(errorCon(400, 'La empresa activa cambió')),
    ).toBe('otro');
  });

  it('un 401 o un 500 son otro', () => {
    expect(clasificarRespuestaDeError(errorCon(401, ''))).toBe('otro');
    expect(clasificarRespuestaDeError(errorCon(500, 'Error'))).toBe('otro');
  });

  it('un error de red (sin respuesta) o nulo es otro', () => {
    expect(clasificarRespuestaDeError({ message: 'Network Error' })).toBe('otro');
    expect(clasificarRespuestaDeError(null)).toBe('otro');
    expect(clasificarRespuestaDeError(undefined)).toBe('otro');
  });
});
