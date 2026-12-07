/**
 * Copia un texto al portapapeles.
 *
 * Devuelve `true` solo cuando el navegador confirmó la copia. Sin la API
 * (contexto no seguro, navegador viejo) o si el permiso se niega, devuelve
 * `false` sin lanzar: quien llama muestra el texto para copiarlo a mano.
 *
 * @param {string} texto
 * @returns {Promise<boolean>}
 */
export const copiarAlPortapapeles = async (texto) => {
  try {
    const clipboard = globalThis.navigator?.clipboard;
    if (!clipboard?.writeText) return false;
    await clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
};

export default copiarAlPortapapeles;
