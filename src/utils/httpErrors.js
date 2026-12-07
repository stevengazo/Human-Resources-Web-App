/** Prefijo con el que la API avisa que la empresa activa cambió en otra pestaña o dispositivo. */
const PREFIJO_EMPRESA_CAMBIADA = 'La empresa activa cambió';

/**
 * Clasifica un error de Axios para decidir qué hace la app de forma global.
 *
 * - `prohibido`: 403, el usuario no tiene permiso para esa acción.
 * - `empresa-cambiada`: 409 cuyo cuerpo empieza por "La empresa activa cambió…";
 *   la pestaña tiene una empresa vieja y hay que recargar.
 * - `otro`: cualquier otro caso (incluido un error de red sin respuesta).
 *
 * @param {unknown} error Error devuelto por Axios.
 * @returns {'prohibido' | 'empresa-cambiada' | 'otro'}
 */
export const clasificarRespuestaDeError = (error) => {
  const respuesta = error?.response;
  if (!respuesta) return 'otro';

  if (respuesta.status === 403) return 'prohibido';

  const cuerpo = respuesta.data;
  if (
    respuesta.status === 409 &&
    typeof cuerpo === 'string' &&
    cuerpo.trim().startsWith(PREFIJO_EMPRESA_CAMBIADA)
  ) {
    return 'empresa-cambiada';
  }

  return 'otro';
};

export default clasificarRespuestaDeError;
