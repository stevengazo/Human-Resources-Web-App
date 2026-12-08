import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SelectCompanyPage from './SelectCompanyPage';
import { useAppContext } from '../context/AppContext';
import { myCompaniesRequest } from '../api/authApi';
import { acceptInviteLoggedInRequest } from '../api/invitationsApi';

vi.mock('../context/AppContext', () => ({ useAppContext: vi.fn() }));
vi.mock('../api/authApi', () => ({ myCompaniesRequest: vi.fn() }));
vi.mock('../api/invitationsApi', () => ({ acceptInviteLoggedInRequest: vi.fn() }));

const CLAVE = 'rh:pending-invite';
const EMPRESAS = [{ companyId: 1, name: 'Acme', role: 'Admin' }];

const renderPagina = () =>
  render(
    <MemoryRouter>
      <SelectCompanyPage />
    </MemoryRouter>,
  );

describe('SelectCompanyPage — invitación pendiente', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(useAppContext).mockReturnValue({
      pendingCompanies: null,
      beginCompanySelection: vi.fn(),
      selectCompany: vi.fn(),
      createCompany: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(myCompaniesRequest).mockResolvedValue({ data: EMPRESAS });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el error de la API con Reintentar y Descartar, y mantiene el token', async () => {
    sessionStorage.setItem(CLAVE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest).mockRejectedValue({
      response: { data: 'La invitación ya venció' },
    });

    renderPagina();

    expect(await screen.findByText('La invitación ya venció')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Descartar invitación' })).toBeTruthy();
    expect(sessionStorage.getItem(CLAVE)).toBe('tok-1');
    // La lista sigue visible junto al error.
    expect(screen.getByText('Acme')).toBeTruthy();
  });

  it('Descartar quita el token y oculta el error', async () => {
    sessionStorage.setItem(CLAVE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest).mockRejectedValue({
      response: { data: 'Fallo' },
    });
    const usuario = userEvent.setup();

    renderPagina();
    await usuario.click(await screen.findByRole('button', { name: 'Descartar invitación' }));

    expect(sessionStorage.getItem(CLAVE)).toBeNull();
    expect(screen.queryByText('Fallo')).toBeNull();
  });

  it('Reintentar que sale bien quita el token y muestra la lista actualizada', async () => {
    sessionStorage.setItem(CLAVE, 'tok-1');
    vi.mocked(acceptInviteLoggedInRequest)
      .mockRejectedValueOnce({ response: { data: 'Fallo' } })
      .mockResolvedValueOnce({ data: {} });
    const usuario = userEvent.setup();

    renderPagina();
    await usuario.click(await screen.findByRole('button', { name: 'Reintentar' }));

    await waitFor(() => expect(sessionStorage.getItem(CLAVE)).toBeNull());
    expect(acceptInviteLoggedInRequest).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull();
    expect(screen.getByText('Acme')).toBeTruthy();
  });
});
