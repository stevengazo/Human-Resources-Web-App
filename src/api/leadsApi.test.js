import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AxiosError } from 'axios';
import apiClient from './apiClient';
import leadsApi from './leadsApi';

/** Adaptador simulado: responde con el estado indicado y captura la petición. */
const respondiendo = (status, data = null, capturar = () => {}) => (config) => {
  capturar(config);
  const response = { data, status, statusText: '', headers: {}, config, request: {} };
  if (status >= 200 && status < 300) return Promise.resolve(response);
  return Promise.reject(
    new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, {}, response),
  );
};

const datosPrueba = {
  name: 'Ana',
  company: 'Demo',
  email: 'ana@demo.com',
  phone: null,
  companySize: '1 a 25 colaboradores',
  message: null,
  website: '',
};

describe('leadsApi.createLead', () => {
  beforeEach(() => {
    apiClient.setCompanyId(null);
    apiClient.onSessionExpired = vi.fn();
    apiClient.onForbidden = null;
    apiClient.onCompanyChanged = vi.fn();
  });

  it('hace POST /Leads con el cuerpo y devuelve solo los datos de la respuesta', async () => {
    let peticion = null;
    apiClient.client.defaults.adapter = respondiendo(
      201,
      { message: '¡Gracias! Te contactaremos pronto.' },
      (config) => {
        peticion = config;
      },
    );

    const resultado = await leadsApi.createLead(datosPrueba);

    expect(peticion.method).toBe('post');
    expect(peticion.url).toBe('/Leads');
    expect(JSON.parse(peticion.data)).toEqual(datosPrueba);
    expect(resultado).toEqual({ message: '¡Gracias! Te contactaremos pronto.' });
  });

  it('no envía X-Company-Id cuando no hay sesión (sitio público anónimo)', async () => {
    let cabeceras = null;
    apiClient.client.defaults.adapter = respondiendo(201, { message: 'ok' }, (config) => {
      cabeceras = config.headers;
    });

    await leadsApi.createLead(datosPrueba);

    expect(cabeceras.get('X-Company-Id')).toBeUndefined();
  });

  it('un 429 se propaga con el texto de la API y no cierra ninguna sesión', async () => {
    apiClient.client.defaults.adapter = respondiendo(
      429,
      'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    );

    await expect(leadsApi.createLead(datosPrueba)).rejects.toMatchObject({
      response: { status: 429 },
    });
    expect(apiClient.onSessionExpired).not.toHaveBeenCalled();
    expect(apiClient.onCompanyChanged).not.toHaveBeenCalled();
  });

  it('un 401 anónimo no redirige ni recarga la página pública', async () => {
    const urlAntes = window.location.href;
    apiClient.client.defaults.adapter = respondiendo(401, null);

    await expect(leadsApi.createLead(datosPrueba)).rejects.toBeTruthy();

    // El interceptor intenta renovar sesión y, sin sesión, solo limpia el estado.
    expect(apiClient.onCompanyChanged).not.toHaveBeenCalled();
    expect(window.location.href).toBe(urlAntes);
  });
});
