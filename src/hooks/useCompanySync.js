import { useEffect, useRef } from 'react';
import { escucharCambioDeEmpresa } from '../utils/companyChannel';

const recargarPagina = () => window.location.reload();

/**
 * Recarga la pestaña cuando otra pestaña cambió a una empresa distinta de la
 * actual: casi todas las páginas guardan datos de la empresa en su propio
 * estado, así que la única forma segura de mostrar la nueva es recargar.
 *
 * @param {number|string|null} companyId  empresa activa de esta pestaña (AppContext)
 * @param {() => void} [recargar]          inyectable para pruebas
 */
const useCompanySync = (companyId, recargar = recargarPagina) => {
  const actualRef = useRef(companyId);
  const recargarRef = useRef(recargar);

  useEffect(() => {
    actualRef.current = companyId;
    recargarRef.current = recargar;
  });

  useEffect(() => {
    return escucharCambioDeEmpresa((nuevaEmpresa) => {
      const actual = actualRef.current;
      // Sin sesión de empresa no hay nada que recargar.
      if (actual == null) return;
      if (String(nuevaEmpresa) === String(actual)) return;
      recargarRef.current();
    });
  }, []);
};

export default useCompanySync;
