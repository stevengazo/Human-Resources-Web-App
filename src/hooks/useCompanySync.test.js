import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import useCompanySync from './useCompanySync';
import { escucharCambioDeEmpresa } from '../utils/companyChannel';

vi.mock('../utils/companyChannel', () => ({
  escucharCambioDeEmpresa: vi.fn(),
}));

/** Simula que otra pestaña anuncia una empresa; devuelve la función de cancelar. */
const anunciarDesdeOtraPestana = (companyId) => {
  const callback = vi.mocked(escucharCambioDeEmpresa).mock.calls.at(-1)[0];
  callback(companyId);
};

describe('useCompanySync', () => {
  let cancelar;

  beforeEach(() => {
    vi.clearAllMocks();
    cancelar = vi.fn();
    vi.mocked(escucharCambioDeEmpresa).mockReturnValue(cancelar);
  });

  it('se suscribe al montar y cancela la suscripción al desmontar', () => {
    const { unmount } = renderHook(() => useCompanySync(1, vi.fn()));

    expect(escucharCambioDeEmpresa).toHaveBeenCalledTimes(1);
    expect(cancelar).not.toHaveBeenCalled();

    unmount();

    expect(cancelar).toHaveBeenCalledTimes(1);
  });

  it('recarga cuando otra pestaña anuncia una empresa distinta', () => {
    const recargar = vi.fn();
    renderHook(() => useCompanySync(1, recargar));

    anunciarDesdeOtraPestana(2);

    expect(recargar).toHaveBeenCalledTimes(1);
  });

  it('no recarga cuando el anuncio es de la misma empresa', () => {
    const recargar = vi.fn();
    renderHook(() => useCompanySync(1, recargar));

    anunciarDesdeOtraPestana(1);

    expect(recargar).not.toHaveBeenCalled();
  });

  it('compara como texto, por si el id llega como string', () => {
    const recargar = vi.fn();
    renderHook(() => useCompanySync(1, recargar));

    anunciarDesdeOtraPestana('1');

    expect(recargar).not.toHaveBeenCalled();
  });

  it('no recarga si esta pestaña no tiene empresa activa', () => {
    const recargar = vi.fn();
    renderHook(() => useCompanySync(null, recargar));

    anunciarDesdeOtraPestana(5);

    expect(recargar).not.toHaveBeenCalled();
  });

  it('compara contra la empresa actual aunque haya cambiado desde el montaje', () => {
    const recargar = vi.fn();
    const { rerender } = renderHook(
      ({ id }) => useCompanySync(id, recargar),
      { initialProps: { id: 1 } },
    );

    rerender({ id: 2 });
    anunciarDesdeOtraPestana(2);

    expect(recargar).not.toHaveBeenCalled();

    anunciarDesdeOtraPestana(3);
    expect(recargar).toHaveBeenCalledTimes(1);
  });
});
