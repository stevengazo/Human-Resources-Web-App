import axios from 'axios';
import { clasificarRespuestaDeError } from '../utils/httpErrors';

/** Recarga la pestaña: la única forma segura de mostrar datos de la empresa nueva. */
const recargarPagina = () => window.location.reload();

/**
 * La sesión ya no vive en `localStorage`: el login la deja en una cookie
 * httpOnly (ver `AuthenticationController`), que JavaScript no puede leer ni
 * adjuntar a mano — por eso `withCredentials: true` en vez del interceptor
 * que antes armaba el header `Authorization`. Es justo lo que mitiga el robo
 * de sesión por XSS que tenía el esquema anterior.
 *
 * La empresa activa sí viaja en cada petición, en la cabecera `X-Company-Id`,
 * para que la API la compare con la de la sesión (ver `setCompanyId`).
 */
class ApiClient {
  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || '/api',
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    /** Se resuelve una sola vez aunque varias peticiones choquen con un 401 a la vez. */
    this.refrescando = null;
    /** Quien haya montado la sesión (`AppContext`) se entera de que ya no hay forma de renovarla. */
    this.onSessionExpired = null;
    /** Empresa activa de la sesión; `null` mientras no hay una (login a medias, cierre de sesión). */
    this.companyId = null;
    /** 403: `AppContext` registra aquí el aviso de "no tienes permiso". */
    this.onForbidden = null;
    /** 409 "La empresa activa cambió…": por defecto recarga; inyectable en pruebas. */
    this.onCompanyChanged = recargarPagina;

    this.client.interceptors.request.use((config) => {
      if (this.companyId != null) {
        config.headers['X-Company-Id'] = String(this.companyId);
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const { config, response } = error;

        const tipo = clasificarRespuestaDeError(error);
        if (tipo === 'prohibido') this.onForbidden?.(error);
        if (tipo === 'empresa-cambiada') this.onCompanyChanged?.();

        const esAuthEndpoint = config?.url?.includes('/Authentication/');
        if (response?.status !== 401 || esAuthEndpoint || config?._reintentado) {
          return Promise.reject(error);
        }

        config._reintentado = true;

        try {
          this.refrescando ??= this.client
            .post('/Authentication/refresh')
            .finally(() => {
              this.refrescando = null;
            });

          await this.refrescando;
          return this.client(config);
        } catch (errorDeRefresh) {
          this.onSessionExpired?.();
          return Promise.reject(errorDeRefresh);
        }
      }
    );
  }

  /**
   * Fija la empresa que viaja en `X-Company-Id`. Se llama desde `AppContext`
   * cada vez que cambia la sesión (login, selección, creación, cierre).
   * @param {number|string|null} id
   */
  setCompanyId(id) {
    this.companyId = id ?? null;
  }

  // Métodos genéricos
  async get(url, config = {}) {
    const response = await this.client.get(url, config);
    return response;
  }

  async post(url, data, config = {}) {
    const response = await this.client.post(url, data, config);
    return response;
  }

  async put(url, data, config = {}) {
    const response = await this.client.put(url, data, config);
    return response;
  }

  async delete(url, config = {}) {
    const response = await this.client.delete(url, config);
    return response;
  }
}

// Singleton
export default new ApiClient();
