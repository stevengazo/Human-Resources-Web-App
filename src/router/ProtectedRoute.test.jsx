import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAppContext } from '../context/AppContext';

vi.mock('../context/AppContext', () => ({
  useAppContext: vi.fn(),
}));

const sesion = (valores = {}) => ({
  isAuthenticated: false,
  authLoading: false,
  company: null,
  pendingCompanies: null,
  ...valores,
});

/** Muestra la ruta actual para comprobar a dónde redirigió el guard. */
const UbicacionActual = () => {
  const location = useLocation();
  return (
    <p data-testid="ubicacion">
      {location.pathname}
      {location.state?.from ? ` (desde ${location.state.from.pathname})` : ''}
    </p>
  );
};

const renderConRutas = (ruta = '/my-profile') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <UbicacionActual />
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/my-profile" element={<p>Perfil</p>} />
          <Route path="/my-loans" element={<p>Préstamos</p>} />
        </Route>
        <Route path="/login" element={<p>Pantalla de login</p>} />
        <Route path="/select-company" element={<p>Selector de empresa</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.mocked(useAppContext).mockReset();
  });

  it('muestra un cargador mientras se restaura la sesión y no redirige', () => {
    vi.mocked(useAppContext).mockReturnValue(sesion({ authLoading: true }));

    renderConRutas();

    expect(screen.getByRole('status', { name: 'Cargando sesión' })).toBeTruthy();
    expect(screen.queryByText('Pantalla de login')).toBeNull();
    expect(screen.queryByText('Perfil')).toBeNull();
  });

  it('renderiza la ruta protegida cuando hay sesión con empresa', () => {
    vi.mocked(useAppContext).mockReturnValue(
      sesion({ isAuthenticated: true, company: { companyId: 1, name: 'Acme' } }),
    );

    renderConRutas();

    expect(screen.getByText('Perfil')).toBeTruthy();
    expect(screen.getByTestId('ubicacion').textContent).toBe('/my-profile');
  });

  it('manda a /select-company si hay identidad sin empresa elegida', () => {
    vi.mocked(useAppContext).mockReturnValue(
      sesion({ isAuthenticated: true, company: null }),
    );

    renderConRutas();

    expect(screen.getByText('Selector de empresa')).toBeTruthy();
    expect(screen.getByTestId('ubicacion').textContent).toBe('/select-company');
  });

  it('manda a /select-company si el login dejó empresas pendientes de elegir', () => {
    vi.mocked(useAppContext).mockReturnValue(
      sesion({ pendingCompanies: [{ companyId: 1, name: 'Acme' }] }),
    );

    renderConRutas();

    expect(screen.getByText('Selector de empresa')).toBeTruthy();
  });

  it('manda a /login recordando la ruta original cuando no hay sesión', () => {
    vi.mocked(useAppContext).mockReturnValue(sesion());

    renderConRutas('/my-loans');

    expect(screen.getByText('Pantalla de login')).toBeTruthy();
    expect(screen.getByTestId('ubicacion').textContent).toBe(
      '/login (desde /my-loans)',
    );
  });

  it('renderiza children en lugar del Outlet cuando se pasan', () => {
    vi.mocked(useAppContext).mockReturnValue(
      sesion({ isAuthenticated: true, company: { companyId: 1, name: 'Acme' } }),
    );

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <p>Hijo directo</p>
        </ProtectedRoute>
      </MemoryRouter>,
    );

    expect(screen.getByText('Hijo directo')).toBeTruthy();
  });
});
