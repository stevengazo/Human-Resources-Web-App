import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import usePendingInvitation, {
  CLAVE_INVITACION_PENDIENTE,
} from './usePendingInvitation';
import { acceptInviteLoggedInRequest } from '../api/invitationsApi';

vi.mock('../api/invitationsApi', () => ({
  acceptInviteLoggedInRequest: vi.fn(),
}));

const errorDeApi = (data, status = 400) => ({ response: { status, data } });

describe('usePendingInvitation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('queda en idle y no llama a la API si no hay invitación pendiente', () => {
    const { result } = renderHook(() => usePendingInvitation());

    expect(result.current.estado).toBe('idle');
    expect(result.current.token).toBeNull();
    expect(acceptInviteLoggedInRequest).not.toHaveBeenCalled();
  });

  it('acepta la invitación pendiente al montar y borra el token al confirmarse', async () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest).mockResolvedValue({ data: {} });

    const { result } = renderHook(() => usePendingInvitation());

    expect(result.current.estado).toBe('aceptando');
    await waitFor(() => expect(result.current.estado).toBe('aceptada'));
    expect(acceptInviteLoggedInRequest).toHaveBeenCalledTimes(1);
    expect(acceptInviteLoggedInRequest).toHaveBeenCalledWith('tok-1');
    expect(sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE)).toBeNull();
    expect(result.current.token).toBeNull();
  });

  it('conserva el token y muestra el mensaje de la API cuando falla', async () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest).mockRejectedValue(
      errorDeApi('La invitación ya venció'),
    );

    const { result } = renderHook(() => usePendingInvitation());

    await waitFor(() => expect(result.current.estado).toBe('error'));
    expect(result.current.mensaje).toBe('La invitación ya venció');
    expect(sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE)).toBe('tok-1');
    expect(result.current.token).toBe('tok-1');
  });

  it('usa el mensaje por defecto cuando el error no trae texto de la API', async () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest).mockRejectedValue(new Error('Network Error'));

    const { result } = renderHook(() => usePendingInvitation());

    await waitFor(() => expect(result.current.estado).toBe('error'));
    expect(result.current.mensaje).toBe('No se pudo aceptar la invitación.');
  });

  it('reintentar vuelve a llamar a la API con el mismo token y, si sale bien, queda aceptada', async () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest)
      .mockRejectedValueOnce(errorDeApi('Sin conexión con la base'))
      .mockResolvedValueOnce({ data: {} });

    const { result } = renderHook(() => usePendingInvitation());
    await waitFor(() => expect(result.current.estado).toBe('error'));

    act(() => {
      result.current.reintentar();
    });

    await waitFor(() => expect(result.current.estado).toBe('aceptada'));
    expect(acceptInviteLoggedInRequest).toHaveBeenLastCalledWith('tok-1');
    expect(acceptInviteLoggedInRequest).toHaveBeenCalledTimes(2);
    expect(sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE)).toBeNull();
  });

  it('reintentar tras otro fallo sigue en error con el mensaje nuevo', async () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest)
      .mockRejectedValueOnce(errorDeApi('Primer fallo'))
      .mockRejectedValueOnce(errorDeApi('Segundo fallo'));

    const { result } = renderHook(() => usePendingInvitation());
    await waitFor(() => expect(result.current.estado).toBe('error'));

    act(() => {
      result.current.reintentar();
    });

    await waitFor(() => expect(result.current.mensaje).toBe('Segundo fallo'));
    expect(result.current.estado).toBe('error');
    expect(sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE)).toBe('tok-1');
  });

  it('descartar borra el token sin llamar a la API y deja idle', async () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest).mockRejectedValue(errorDeApi('Fallo'));

    const { result } = renderHook(() => usePendingInvitation());
    await waitFor(() => expect(result.current.estado).toBe('error'));

    act(() => {
      result.current.descartar();
    });

    expect(result.current.estado).toBe('idle');
    expect(result.current.mensaje).toBe('');
    expect(result.current.token).toBeNull();
    expect(sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE)).toBeNull();
    expect(acceptInviteLoggedInRequest).toHaveBeenCalledTimes(1);
  });

  it('reintentar no hace nada si ya no hay token', () => {
    const { result } = renderHook(() => usePendingInvitation());

    act(() => {
      result.current.reintentar();
    });

    expect(acceptInviteLoggedInRequest).not.toHaveBeenCalled();
    expect(result.current.estado).toBe('idle');
  });
});
