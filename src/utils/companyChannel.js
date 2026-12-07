/**
 * Avisa a las demás pestañas del navegador que se cambió de empresa activa,
 * para que recarguen y no muestren datos de la empresa anterior.
 *
 * Canal principal: BroadcastChannel. Respaldo para navegadores sin él: la
 * clave de localStorage, cuyo evento `storage` llega a las demás pestañas.
 */

export const CANAL_EMPRESA = 'rh-empresa';
export const CLAVE_EMPRESA_ACTIVA = 'rh:empresa-activa';

const hayBroadcastChannel = () => typeof BroadcastChannel !== 'undefined';

/**
 * Anuncia a las demás pestañas la empresa recién elegida.
 * @param {number|string} companyId
 */
export const anunciarCambioDeEmpresa = (companyId) => {
  const mensaje = { companyId, at: Date.now() };

  if (hayBroadcastChannel()) {
    const canal = new BroadcastChannel(CANAL_EMPRESA);
    canal.postMessage(mensaje);
    canal.close();
  }

  try {
    localStorage.setItem(CLAVE_EMPRESA_ACTIVA, JSON.stringify(mensaje));
  } catch {
    /* almacenamiento lleno o bloqueado: el canal principal ya avisó */
  }
};

/**
 * Escucha los anuncios de cambio de empresa de otras pestañas.
 * Un mismo anuncio puede llegar por los dos caminos; se entrega una sola vez.
 *
 * @param {(companyId: number|string) => void} callback
 * @returns {() => void} función para dejar de escuchar
 */
export const escucharCambioDeEmpresa = (callback) => {
  let ultimoAt = null;

  const entregar = (mensaje) => {
    if (!mensaje || mensaje.companyId == null) return;
    if (mensaje.at === ultimoAt) return;
    ultimoAt = mensaje.at;
    callback(mensaje.companyId);
  };

  const alRecibirPorCanal = (evento) => entregar(evento.data);

  const alCambiarStorage = (evento) => {
    if (evento.key !== CLAVE_EMPRESA_ACTIVA || !evento.newValue) return;
    try {
      entregar(JSON.parse(evento.newValue));
    } catch {
      /* valor corrupto: se ignora */
    }
  };

  let canal = null;
  if (hayBroadcastChannel()) {
    canal = new BroadcastChannel(CANAL_EMPRESA);
    canal.addEventListener('message', alRecibirPorCanal);
  }
  window.addEventListener('storage', alCambiarStorage);

  return () => {
    if (canal) {
      canal.removeEventListener('message', alRecibirPorCanal);
      canal.close();
    }
    window.removeEventListener('storage', alCambiarStorage);
  };
};
