/**
 * Coreografía de las entradas del sitio público.
 *
 * Funciones puras (sin React) para poder probarlas sin renderizar. Los
 * componentes `Reveal`, `SectionHeading` y la portada leen de aquí, así el
 * ritmo de todo el sitio se ajusta en un solo lugar.
 */

/** Ease-out fuerte: arranca rápido y se asienta suave (lo que pide una entrada). */
export const EASE_OUT = [0.23, 1, 0.32, 1];

/** Duraciones en segundos. Marketing admite entradas más largas que el panel. */
export const DURACION = { lead: 0.6, apoyo: 0.5, decoracion: 0.4 };

/** Distancia que recorre cada papel: el protagonista viaja más que el resto. */
const DESPLAZAMIENTO = { lead: 16, apoyo: 8, decoracion: 0 };

/**
 * Retardo para el elemento `indice` de una lista que entra escalonada.
 *
 * El paso se va acortando (curva de potencia) para que el grupo se lea como
 * una ola y no como un metrónomo, y se corta en `max` para que el elemento 20
 * no espere 20 veces el paso.
 *
 * @param {number} indice              Posición (0 = primero).
 * @param {object} [opciones]
 * @param {number} [opciones.paso]     Retardo del segundo elemento, en segundos.
 * @param {number} [opciones.max]      Tope del retardo, en segundos.
 * @param {boolean} [opciones.reducido] `prefers-reduced-motion`: sin retardo.
 * @returns {number} Segundos, redondeado a milisegundos.
 */
export function retardoEscalonado(
  indice,
  { paso = 0.08, max = 0.3, reducido = false } = {}
) {
  if (reducido || !Number.isFinite(indice) || indice <= 0) return 0;
  const retardo = Math.min(max, paso * Math.pow(indice, 0.75));
  return Math.round(retardo * 1000) / 1000;
}

/**
 * Variantes de framer-motion para el contenedor de una entrada coordinada
 * (portada o encabezado de página). Los hijos usan `varianteDeEntrada`.
 *
 * @param {boolean} [reducido] Con movimiento reducido todo aparece junto.
 */
export function contenedorDeEntrada(reducido = false) {
  return {
    oculto: {},
    visible: {
      transition: reducido
        ? { staggerChildren: 0 }
        : { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };
}

/**
 * Variantes de un hijo según su papel en la coreografía.
 *
 * - `lead`: el título; sube 16px.
 * - `apoyo`: bajada y botones; suben 8px.
 * - `decoracion`: antetítulos y distintivos; solo se desvanecen.
 *
 * Con movimiento reducido se conserva la opacidad y se quita el desplazamiento.
 *
 * @param {'lead'|'apoyo'|'decoracion'} [papel]
 * @param {boolean} [reducido]
 */
export function varianteDeEntrada(papel = 'apoyo', reducido = false) {
  const y = reducido ? 0 : (DESPLAZAMIENTO[papel] ?? DESPLAZAMIENTO.apoyo);
  const duration = reducido ? 0.2 : (DURACION[papel] ?? DURACION.apoyo);
  return {
    oculto: { opacity: 0, y },
    visible: { opacity: 1, y: 0, transition: { duration, ease: EASE_OUT } },
  };
}

/**
 * Separa una cifra de marketing ("30+", "100%", "₡1 500") en prefijo, número y
 * sufijo para poder animar solo la parte numérica.
 *
 * @param {string|number} valor
 * @returns {{prefijo: string, numero: number, sufijo: string, decimales: number} | null}
 *   `null` si no hay número que animar (se muestra el texto tal cual).
 */
export function parseCifra(valor) {
  if (valor === null || valor === undefined) return null;
  const texto = String(valor);
  const m = texto.match(/^(\D*?)(\d[\d\s.,]*\d|\d)(.*)$/);
  if (!m) return null;
  const crudo = m[2].replace(/[\s.]/g, '').replace(',', '.');
  const numero = Number(crudo);
  if (!Number.isFinite(numero)) return null;
  const decimales = crudo.includes('.') ? crudo.split('.')[1].length : 0;
  return { prefijo: m[1], numero, sufijo: m[3], decimales };
}

/**
 * Texto de la cifra en un punto de su animación.
 *
 * @param {ReturnType<typeof parseCifra>} cifra
 * @param {number} progreso 0 a 1 (se recorta a ese rango).
 */
export function formatearCifra(cifra, progreso = 1) {
  if (!cifra) return '';
  const p = Math.min(1, Math.max(0, Number.isFinite(progreso) ? progreso : 1));
  const valor = cifra.numero * p;
  const numero = valor.toLocaleString('es-CR', {
    minimumFractionDigits: cifra.decimales,
    maximumFractionDigits: cifra.decimales,
  });
  return `${cifra.prefijo}${numero}${cifra.sufijo}`;
}
