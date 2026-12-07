import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';

import { myCompaniesRequest } from '../api/authApi';

/**
 * Empresas a las que pertenece la cuenta, pedidas bajo demanda (`cargar`).
 *
 * - `empresas`: `null` hasta la primera carga; después, la lista (puede ser vacía).
 * - `fallo`: `true` si la última carga no pudo completarse.
 */
const useMisEmpresas = () => {
  const [empresas, setEmpresas] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setFallo(false);
    try {
      const { data } = await myCompaniesRequest();
      setEmpresas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setFallo(true);
      toast.error('No se pudieron cargar tus empresas.');
    } finally {
      setCargando(false);
    }
  }, []);

  return { empresas, cargando, fallo, cargar };
};

export default useMisEmpresas;
