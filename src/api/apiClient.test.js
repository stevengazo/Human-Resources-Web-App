import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AxiosError } from 'axios';
import apiClient from './apiClient';

/**
 * Adaptador simulado: responde con el estado indicado. Con Axios, un adaptador
 * propio debe rechazar él mismo los códigos de error (no pasa por `validateStatus`).
 */
const respondiendo = (status, data = null, capturar = () => {}) => (config) => {
  capturar(config);
  const response = { data, status, statusText: '', headers: {}, config, request: {} };
  if (status >= 200 && status < 300) return Promise.resolve(response);
  return Promise.reject(
    new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, {}, response),
  );
};

describe('apiClient — empresa activa (X-Company-Id)', () => {
  beforeEach(() => {
    apiClient.setCompanyId(null);
    apiClient.onForbidden = null;
    apiClient.onCompanyChanged = vi.fn();
  });

  it('envía X-Company-Id con la empresa fijada', async () => {
    let cabeceras = null;
    apiClient.client.defaults.adapter = respondiendo(200, {}, (config) => {
      cabeceras = config.headers;
    });
    apiClient.setCompanyId(42);

    await apiClient.get('/Employee');

    expect(cabeceras.get('X-Company-Id')).toBe('42');
  });

  it('acepta el id como texto', async () => {
    let cabeceras = null;
    apiClient.client.defaults.adapter = respondiendo(200, {}, (config) => {
      cabeceras = config.headers;
    });
    apiClient.setCompanyId('7');

    await apiClient.get('/Employee');

    expect(cabeceras.get('X-Company-Id')).toBe('7');
  });

  it('no envía la cabecera cuando no hay empresa', async () => {
    let cabeceras = null;
    apiClient.client.defaults.adapter = respondiendo(200, {}, (config) => {
      cabeceras = config.headers;
    });
    apiClient.setCompanyId(null);

    await apiClient.get('/Employee');

    expect(cabeceras.get('X-Company-Id')).toBeUndefined();
  });
});

describe('apiClient — respuestas de error', () => {
  beforeEach(() => {
    apiClient.setCompanyId(1);
    apiClient.onForbidden = vi.fn();
    apiClient.onCompanyChanged = vi.fn();
  });

  it('un 403 avisa con onForbidden y sigue rechazando la promesa', async () => {
    apiClient.client.defaults.adapter = respondiendo(403, 'Sin permiso');

    await expect(apiClient.post('/Employee', {})).rejects.toMatchObject({
      response: { status: 403 },
    });
    expect(apiClient.onForbidden).toHaveBeenCalledTimes(1);
    expect(apiClient.onCompanyChanged).not.toHaveBeenCalled();
  });

  it('un 409 de empresa cambiada recarga (onCompanyChanged) y rechaza', async () => {
    apiClient.client.defaults.adapter = respondiendo(
      409,
      'La empresa activa cambió en otra pestaña o dispositivo. Recarga la página.',
    );

    await expect(apiClient.get('/Employee')).rejects.toMatchObject({
      response: { status: 409 },
    });
    expect(apiClient.onCompanyChanged).toHaveBeenCalledTimes(1);
    expect(apiClient.onForbidden).not.toHaveBeenCalled();
  });

  it('un 409 por restricción de base de datos no recarga', async () => {
    apiClient.client.defaults.adapter = respondiendo(
      409,
      'Ya existe un departamento con ese nombre',
    );

    await expect(apiClient.post('/Departaments', {})).rejects.toBeTruthy();
    expect(apiClient.onCompanyChanged).not.toHaveBeenCalled();
  });

  it('una respuesta correcta no dispara ningún manejador', async () => {
    apiClient.client.defaults.adapter = respondiendo(200, [{ id: 1 }]);

    const respuesta = await apiClient.get('/Employee');

    expect(respuesta.data).toEqual([{ id: 1 }]);
    expect(apiClient.onForbidden).not.toHaveBeenCalled();
    expect(apiClient.onCompanyChanged).not.toHaveBeenCalled();
  });
});
