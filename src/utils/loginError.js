import { mensajeDeError } from './apiError';

export const MENSAJE_CREDENCIALES = 'Usuario o contraseña incorrectos';
export const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor.';
const MENSAJE_POR_DEFECTO = 'No se pudo iniciar sesión. Intentá de nuevo.';

/** Texto genérico que devuelve la API cuando las credenciales no coinciden. */
const TEXTO_CREDENCIALES_API = 'Credenciales inválidas';

const esErrorDeRed = (error) =>
  !error?.response && (Boolean(error?.request) || error?.code === 'ERR_NETWORK');

/**
 * Decide el mensaje que ve el usuario cuando falla el inicio de sesión.
 *
 * - Sin respuesta del servidor (red caída) → aviso de conexión.
 * - 401 con un texto propio de la API (p. ej. cuenta desactivada, sin empresa
 *   activa) → ese texto. El genérico "Credenciales inválidas" se reemplaza por
 *   el mensaje amigable de siempre.
 * - 401 sin texto útil → "Usuario o contraseña incorrectos".
 * - Otros estados → el mensaje de la API si lo hay, o un mensaje por defecto.
 *
 * @param {unknown} error  Error de Axios.
 * @returns {string}
 */
export const mensajeDeLogin = (error) => {
  if (esErrorDeRed(error)) return MENSAJE_SIN_CONEXION;

  if (error?.response?.status === 401) {
    const data = error.response.data;
    if (typeof data === 'string') {
      const texto = data.trim();
      if (texto && texto !== TEXTO_CREDENCIALES_API) return texto;
    }
    return MENSAJE_CREDENCIALES;
  }

  return mensajeDeError(error, MENSAJE_POR_DEFECTO);
};

export default mensajeDeLogin;
