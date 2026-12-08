import apiClient from './apiClient';

/**
 * Prospectos del sitio público (formulario de solicitud de demostración).
 * El endpoint es anónimo: no requiere sesión.
 */
const leadsApi = {
  /**
   * Envía una solicitud de demostración.
   *
   * @param {Object} datos Cuerpo de `POST /api/Leads` (ver `utils/leadPayload.js`).
   * @returns {Promise<{ message: string }>} Respuesta 201 de la API.
   * @throws Error de Axios: 400 (`errors` por campo), 429 (demasiados intentos).
   */
  createLead: async (datos) => {
    const { data } = await apiClient.post('/Leads', datos);
    return data;
  },
};

export default leadsApi;
