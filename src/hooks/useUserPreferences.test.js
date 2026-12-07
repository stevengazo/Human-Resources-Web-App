import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';

import useUserPreferences from './useUserPreferences';
import userPreferencesApi from '../api/userPreferencesApi';
import FileApi from '../api/FileApi';
import { useAppContext } from '../context/AppContext';
import useTheme from './useTheme';

vi.mock('../api/userPreferencesApi', () => ({
  default: { getForUser: vi.fn(), saveForUser: vi.fn() },
}));
vi.mock('../api/FileApi', () => ({
  default: { getByReference: vi.fn(), upload: vi.fn(), delete: vi.fn() },
}));
vi.mock('../context/AppContext', () => ({ useAppContext: vi.fn() }));
vi.mock('./useTheme', () => ({ default: vi.fn() }));

const CACHE_EMPRESA_7 = { themeId: 'violeta', mode: 'dark', accentColor: null, backgroundOpacity: 80 };
const PREFS_SERVIDOR = { themeId: 'azul', mode: 'light', accentColor: null, backgroundOpacity: 100 };

const contexto = (companyId) => ({
  user: { id: 'u1', roles: ['Employee'] },
  company: companyId == null ? null : { companyId, name: 'Acme' },
});

const preparar = ({ companyId = 7, servidor = 'pendiente' } = {}) => {
  vi.mocked(useAppContext).mockReturnValue(contexto(companyId));
  vi.mocked(useTheme).mockReturnValue({
    tema: 'azul',
    modo: 'light',
    setTema: vi.fn(),
    setModo: vi.fn(),
  });
  if (servidor === 'pendiente') {
    // Sin respuesta: así se ve solo lo que aporta la caché.
    userPreferencesApi.getForUser.mockReturnValue(new Promise(() => {}));
  } else {
    userPreferencesApi.getForUser.mockResolvedValue({ data: servidor });
  }
  FileApi.getByReference.mockResolvedValue([]);
};

describe('useUserPreferences — caché por empresa', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lee la caché de la empresa activa', async () => {
    localStorage.setItem('rh:prefs:7', JSON.stringify(CACHE_EMPRESA_7));
    preparar({ companyId: 7 });

    const { result } = renderHook(() => useUserPreferences());

    expect(result.current.prefs).toEqual(CACHE_EMPRESA_7);
  });

  it('no aplica la caché de otra empresa', async () => {
    localStorage.setItem('rh:prefs:8', JSON.stringify(CACHE_EMPRESA_7));
    preparar({ companyId: 7 });

    const { result } = renderHook(() => useUserPreferences());

    expect(result.current.prefs).toBeNull();
  });

  it('guarda la respuesta del servidor bajo la clave de la empresa, no en la global', async () => {
    preparar({ companyId: 7, servidor: PREFS_SERVIDOR });

    renderHook(() => useUserPreferences());

    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem('rh:prefs:7'))).toEqual(PREFS_SERVIDOR),
    );
    expect(localStorage.getItem('rh:prefs')).toBeNull();
  });

  it('al cambiar de empresa toma la caché de la nueva y no la de la anterior', async () => {
    localStorage.setItem('rh:prefs:7', JSON.stringify(CACHE_EMPRESA_7));
    localStorage.setItem('rh:prefs:9', JSON.stringify({ ...PREFS_SERVIDOR, themeId: 'verde' }));
    preparar({ companyId: 7 });
    const { result, rerender } = renderHook(() => useUserPreferences());
    expect(result.current.prefs).toEqual(CACHE_EMPRESA_7);

    vi.mocked(useAppContext).mockReturnValue(contexto(9));
    rerender();

    await waitFor(() =>
      expect(result.current.prefs).toEqual({ ...PREFS_SERVIDOR, themeId: 'verde' }),
    );
  });

  it('sin empresa activa no lee la caché de otra empresa ni escribe una clave nula', async () => {
    localStorage.setItem('rh:prefs:7', JSON.stringify(CACHE_EMPRESA_7));
    preparar({ companyId: null, servidor: PREFS_SERVIDOR });

    const { result } = renderHook(() => useUserPreferences());

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.prefs).toEqual(PREFS_SERVIDOR);
    expect(localStorage.getItem('rh:prefs:null')).toBeNull();
    expect(JSON.parse(localStorage.getItem('rh:prefs:7'))).toEqual(CACHE_EMPRESA_7);
  });

  it('borra una sola vez la clave global antigua rh:prefs', async () => {
    localStorage.setItem('rh:prefs', JSON.stringify(CACHE_EMPRESA_7));
    preparar({ companyId: 7 });

    renderHook(() => useUserPreferences());

    expect(localStorage.getItem('rh:prefs')).toBeNull();
  });

  it('no toca la caché de empresas al borrar la clave antigua', async () => {
    localStorage.setItem('rh:prefs', JSON.stringify(CACHE_EMPRESA_7));
    localStorage.setItem('rh:prefs:7', JSON.stringify(PREFS_SERVIDOR));
    preparar({ companyId: 7 });

    const { result } = renderHook(() => useUserPreferences());

    expect(result.current.prefs).toEqual(PREFS_SERVIDOR);
    expect(localStorage.getItem('rh:prefs:7')).not.toBeNull();
  });

  it('guardar preferencias escribe en la caché de la empresa activa', async () => {
    preparar({ companyId: 7 });
    userPreferencesApi.saveForUser.mockResolvedValue({ data: PREFS_SERVIDOR });
    const { result } = renderHook(() => useUserPreferences());

    await act(async () => {
      await result.current.guardar({ themeId: 'azul', mode: 'light' });
    });

    expect(JSON.parse(localStorage.getItem('rh:prefs:7'))).toEqual(PREFS_SERVIDOR);
    expect(localStorage.getItem('rh:prefs:9')).toBeNull();
  });
});
