/**
 * Reglas de contraseña, las mismas que aplica Identity por defecto en la API
 * (`AddIdentity` sin opciones personalizadas): al menos 6 caracteres, un
 * dígito, una mayúscula, una minúscula y un carácter no alfanumérico.
 *
 * Los textos están en español porque se muestran tal cual en el formulario.
 */
export const REGLAS_CONTRASENA = [
  {
    id: 'longitud',
    texto: 'Al menos 6 caracteres',
    cumple: (pw) => pw.length >= 6,
  },
  {
    id: 'digito',
    texto: 'Un número',
    cumple: (pw) => /\p{Nd}/u.test(pw),
  },
  {
    id: 'mayuscula',
    texto: 'Una letra mayúscula',
    cumple: (pw) => /\p{Lu}/u.test(pw),
  },
  {
    id: 'minuscula',
    texto: 'Una letra minúscula',
    cumple: (pw) => /\p{Ll}/u.test(pw),
  },
  {
    id: 'simbolo',
    texto: 'Un símbolo, como ! # o *',
    cumple: (pw) => /[^\p{L}\p{Nd}]/u.test(pw),
  },
];

/**
 * Estado de cada regla para una contraseña (útil para pintar la lista en vivo).
 * @param {string} [password]
 * @returns {{ id: string, texto: string, cumple: boolean }[]}
 */
export const evaluarReglasContrasena = (password = '') => {
  const pw = password ?? '';
  return REGLAS_CONTRASENA.map(({ id, texto, cumple }) => ({
    id,
    texto,
    cumple: cumple(pw),
  }));
};

/**
 * Textos de las reglas que la contraseña todavía no cumple. Lista vacía = válida.
 * @param {string} [password]
 * @returns {string[]}
 */
export const reglasIncumplidas = (password = '') =>
  evaluarReglasContrasena(password)
    .filter((regla) => !regla.cumple)
    .map((regla) => regla.texto);

/** @param {string} [password] */
export const contrasenaValida = (password = '') =>
  reglasIncumplidas(password).length === 0;
