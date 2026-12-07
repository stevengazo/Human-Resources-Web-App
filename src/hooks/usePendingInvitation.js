import { useCallback, useEffect, useRef, useState } from 'react';
import { acceptInviteLoggedInRequest } from '../api/invitationsApi';
import { mensajeDeError } from '../utils/apiError';

/**
 * Token de una invitación que espera a que la cuenta inicie sesión. Lo deja
 * `AcceptInvitePage` en `sessionStorage`.
 */
export const CLAVE_INVITACION_PENDIENTE = 'rh:pending-invite';

const MENSAJE_POR_DEFECTO = 'No se pudo aceptar la invitación.';

/**
 * Acepta la invitación pendiente con la sesión ya iniciada.
 *
 * El token solo se borra de `sessionStorage` cuando la API confirma la
 * aceptación: si falla, queda guardado y el usuario puede reintentar o
 * descartarla a propósito.
 *
 * Estados: `idle` (no hay invitación o se descartó), `aceptando`, `error`,
 * `aceptada`.
 */
const usePendingInvitation = () => {
  const [token, setToken] = useState(() =>
    sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE),
  );
  const [estado, setEstado] = useState(() =>
    sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE) ? 'aceptando' : 'idle',
  );
  const [mensaje, setMensaje] = useState('');
  const iniciado = useRef(false);

  const aceptar = useCallback(async (tokenAceptar) => {
    try {
      await acceptInviteLoggedInRequest(tokenAceptar);
      sessionStorage.removeItem(CLAVE_INVITACION_PENDIENTE);
      setToken(null);
      setMensaje('');
      setEstado('aceptada');
    } catch (error) {
      console.error('No se pudo aceptar la invitación pendiente:', error);
      setMensaje(mensajeDeError(error, MENSAJE_POR_DEFECTO));
      setEstado('error');
    }
  }, []);

  // Una sola vez al montar (StrictMode monta dos veces en desarrollo).
  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    const pendiente = sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE);
    // Los setState de `aceptar` ocurren tras la respuesta de la API, no aquí.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pendiente) aceptar(pendiente);
  }, [aceptar]);

  const reintentar = useCallback(() => {
    if (!token) return;
    setMensaje('');
    setEstado('aceptando');
    aceptar(token);
  }, [token, aceptar]);

  const descartar = useCallback(() => {
    sessionStorage.removeItem(CLAVE_INVITACION_PENDIENTE);
    setToken(null);
    setMensaje('');
    setEstado('idle');
  }, []);

  return { token, estado, mensaje, reintentar, descartar };
};

export default usePendingInvitation;
