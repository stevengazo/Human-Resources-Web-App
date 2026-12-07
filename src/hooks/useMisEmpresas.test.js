import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import toast from 'react-hot-toast';

import useMisEmpresas from './useMisEmpresas';
import { myCompaniesRequest } from '../api/authApi';

vi.mock('react-hot-toast', () => ({ default: { error: vi.fn() } }));
vi.mock('../api/authApi', () => ({ myCompaniesRequest: vi.fn() }));

const EMPRESAS = [{ companyId: 1, name: 'Acme', role: 'Admin' }];

describe('useMisEmpresas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('empieza sin empresas cargadas y no pide nada hasta llamar a cargar', () => {
    const { result } = renderHook(() => useMisEmpresas());

    expect(result.current.empresas).toBeNull();
    expect(result.current.cargando).toBe(false);
    expect(myCompaniesRequest).not.toHaveBeenCalled();
  });

  it('cargar guarda la lista de empresas', async () => {
    myCompaniesRequest.mockResolvedValue({ data: EMPRESAS });
    const { result } = renderHook(() => useMisEmpresas());

    await act(() => result.current.cargar());

    expect(result.current.empresas).toEqual(EMPRESAS);
    expect(result.current.fallo).toBe(false);
  });

  it('una respuesta que no es lista se trata como lista vacía', async () => {
    myCompaniesRequest.mockResolvedValue({ data: null });
    const { result } = renderHook(() => useMisEmpresas());

    await act(() => result.current.cargar());

    expect(result.current.empresas).toEqual([]);
  });

  it('si la petición falla marca fallo y avisa, sin inventar empresas', async () => {
    myCompaniesRequest.mockRejectedValue(new Error('red'));
    const { result } = renderHook(() => useMisEmpresas());

    await act(() => result.current.cargar());

    expect(result.current.fallo).toBe(true);
    expect(result.current.empresas).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('No se pudieron cargar tus empresas.');
  });

  it('un reintento exitoso limpia el fallo anterior', async () => {
    myCompaniesRequest
      .mockRejectedValueOnce(new Error('red'))
      .mockResolvedValueOnce({ data: EMPRESAS });
    const { result } = renderHook(() => useMisEmpresas());

    await act(() => result.current.cargar());
    await act(() => result.current.cargar());

    expect(result.current.fallo).toBe(false);
    expect(result.current.empresas).toEqual(EMPRESAS);
  });
});
