import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { AppProvider, useAppContext } from './AppContext';
import apiClient from '../api/apiClient';
import { refreshRequest } from '../api/authApi';

vi.mock('react-hot-toast', () => ({ default: { error: vi.fn() } }));
vi.mock('../api/authApi', () => ({
  refreshRequest: vi.fn(),
  logoutRequest: vi.fn(() => Promise.resolve()),
  selectCompanyRequest: vi.fn(),
  createCompanyRequest: vi.fn(),
}));

const montar = async () => {
  const { result } = renderHook(() => useAppContext(), {
    wrapper: AppProvider,
  });
  // Espera a que termine el refresco inicial, para no pisar los pasos del test.
  await waitFor(() => expect(result.current.authLoading).toBe(false));
  return result;
};

describe('AppContext — empresa activa y avisos globales', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    refreshRequest.mockRejectedValue(new Error('sin sesión'));
    apiClient.setCompanyId(null);
  });

  it('al entrar en una empresa, fija su id en el cliente HTTP', async () => {
    const result = await montar();

    act(() => {
      result.current.login({
        user: { id: 'u1', roles: ['Admin'] },
        company: { companyId: 5, name: 'Acme' },
      });
    });

    expect(apiClient.companyId).toBe(5);
  });

  it('sin empresa en la respuesta, deja el id en null', async () => {
    const result = await montar();

    act(() => {
      result.current.login({ user: { id: 'u1', roles: [] } });
    });

    expect(apiClient.companyId).toBeNull();
  });

  it('al cerrar sesión limpia el id de empresa', async () => {
    const result = await montar();
    act(() => {
      result.current.login({ user: { id: 'u1', roles: [] }, company: { companyId: 9 } });
    });

    act(() => {
      result.current.logout();
    });

    expect(apiClient.companyId).toBeNull();
  });

  it('registra el aviso de 403 con el texto en español', async () => {
    await montar();

    apiClient.onForbidden();

    expect(toast.error).toHaveBeenCalledWith('No tienes permiso para esta acción.');
  });
});
