/**
 * Adónde ir después de cambiar de empresa.
 *
 * Un Admin que estaba en el panel de administración vuelve a `/manager`; el
 * resto de casos va a `/my-profile`. Se decide con los roles de la sesión
 * NUEVA (la que devuelve `select-company`), no con los de la anterior: al
 * cambiar de empresa el rol puede ser otro.
 *
 * @param {{ roles?: string[], rutaActual?: string }} [opciones]
 * @returns {'/manager' | '/my-profile'}
 */
export const destinoTrasCambiarEmpresa = ({ roles, rutaActual = '' } = {}) => {
  const esAdmin = Array.isArray(roles) && roles.includes('Admin');
  const estabaEnManager =
    rutaActual === '/manager' || rutaActual.startsWith('/manager/');

  return esAdmin && estabaEnManager ? '/manager' : '/my-profile';
};

export default destinoTrasCambiarEmpresa;
