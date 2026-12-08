/** Quita espacios; un valor ausente cuenta como cadena vacía. */
const limpio = (valor) => (valor ?? '').trim();

/** Texto recortado, o `null` si queda vacío (campos opcionales). */
const opcional = (valor) => {
  const texto = limpio(valor);
  return texto === '' ? null : texto;
};

/**
 * Convierte los datos del formulario de contacto (en español) al cuerpo que
 * espera `POST /api/Leads`.
 *
 * `website` es el campo trampa (honeypot): viaja tal cual está en el formulario,
 * sin recortar. Un humano lo deja vacío; si un bot lo rellena, la API lo ve.
 *
 * @param {{ nombre?: string, empresa?: string, email?: string, telefono?: string,
 *           tamano?: string, mensaje?: string, website?: string }} datos
 * @returns {{ name: string, company: string, email: string, phone: string|null,
 *             companySize: string, message: string|null, website: string }}
 */
export const aPayloadDeProspecto = (datos = {}) => ({
  name: limpio(datos.nombre),
  company: limpio(datos.empresa),
  email: limpio(datos.email),
  phone: opcional(datos.telefono),
  companySize: limpio(datos.tamano),
  message: opcional(datos.mensaje),
  website: datos.website ?? '',
});

export default aPayloadDeProspecto;
