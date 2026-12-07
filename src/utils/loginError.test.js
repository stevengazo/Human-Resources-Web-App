import { describe, it, expect } from 'vitest';
import {
  mensajeDeLogin,
  MENSAJE_CREDENCIALES,
  MENSAJE_SIN_CONEXION,
} from './loginError';

const respuesta = (status, data) => ({ response: { status, data } });

describe('mensajeDeLogin', () => {
  it('usa el mensaje genérico cuando la API responde 401 con "Credenciales inválidas"', () => {
    expect(mensajeDeLogin(respuesta(401, 'Credenciales inválidas'))).toBe(
      'Usuario o contraseña incorrectos',
    );
  });

  it('muestra el texto de la API cuando es un 401 con otro mensaje (cuenta desactivada)', () => {
    expect(mensajeDeLogin(respuesta(401, 'La cuenta está desactivada'))).toBe(
      'La cuenta está desactivada',
    );
  });

  it('muestra el texto de la API cuando no hay empresa activa', () => {
    expect(mensajeDeLogin(respuesta(401, 'La cuenta no tiene una empresa activa'))).toBe(
      'La cuenta no tiene una empresa activa',
    );
  });

  it('recorta los espacios del texto de la API', () => {
    expect(mensajeDeLogin(respuesta(401, '  Cuenta bloqueada  '))).toBe('Cuenta bloqueada');
  });

  it('usa el mensaje genérico cuando el 401 viene sin texto', () => {
    expect(mensajeDeLogin(respuesta(401, ''))).toBe(MENSAJE_CREDENCIALES);
    expect(mensajeDeLogin(respuesta(401, '   '))).toBe(MENSAJE_CREDENCIALES);
    expect(mensajeDeLogin(respuesta(401, undefined))).toBe(MENSAJE_CREDENCIALES);
  });

  it('usa el mensaje genérico cuando el 401 trae un objeto sin texto útil', () => {
    expect(mensajeDeLogin(respuesta(401, { errors: {} }))).toBe(MENSAJE_CREDENCIALES);
  });

  it('avisa de falta de conexión cuando no hay respuesta (error de red de Axios)', () => {
    const errorDeRed = { request: {}, message: 'Network Error', code: 'ERR_NETWORK' };
    expect(mensajeDeLogin(errorDeRed)).toBe('No se pudo conectar con el servidor.');
    expect(mensajeDeLogin(errorDeRed)).toBe(MENSAJE_SIN_CONEXION);
  });

  it('avisa de falta de conexión cuando hay request pero no response', () => {
    expect(mensajeDeLogin({ request: {} })).toBe(MENSAJE_SIN_CONEXION);
  });

  it('para otros estados usa el mensaje de la API si lo trae', () => {
    expect(mensajeDeLogin(respuesta(400, 'El correo no es válido'))).toBe(
      'El correo no es válido',
    );
  });

  it('para otros estados sin mensaje usa el texto por defecto', () => {
    expect(mensajeDeLogin(respuesta(500, ''))).toBe(
      'No se pudo iniciar sesión. Intentá de nuevo.',
    );
  });

  it('con un error sin response ni request usa el texto por defecto, no el de red', () => {
    expect(mensajeDeLogin(new Error('boom'))).toBe(
      'No se pudo iniciar sesión. Intentá de nuevo.',
    );
  });

  it('acepta undefined sin lanzar', () => {
    expect(mensajeDeLogin(undefined)).toBe('No se pudo iniciar sesión. Intentá de nuevo.');
  });
});
