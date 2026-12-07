import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import toast from 'react-hot-toast';

import CompanySwitcher from './CompanySwitcher';
import { useAppContext } from '../../context/AppContext';
import { myCompaniesRequest } from '../../api/authApi';
import { anunciarCambioDeEmpresa } from '../../utils/companyChannel';

vi.mock('react-hot-toast', () => ({ default: { error: vi.fn() } }));
vi.mock('../../context/AppContext', () => ({ useAppContext: vi.fn() }));
vi.mock('../../api/authApi', () => ({ myCompaniesRequest: vi.fn() }));
vi.mock('../../utils/companyChannel', () => ({ anunciarCambioDeEmpresa: vi.fn() }));

const ACTIVA = { companyId: 1, name: 'Acme', role: 'Admin' };
const BETA = { companyId: 2, name: 'Beta', role: 'Employee' };

/** Reemplaza `window.location` para leer la redirección sin recargar la página. */
const ubicacionFalsa = (pathname) => ({ pathname, href: `http://localhost${pathname}` });
let ubicacionOriginal;
let ubicacion;

const preparar = ({ empresas = [ACTIVA, BETA], selectCompany = vi.fn(), pathname = '/manager/employees' } = {}) => {
  myCompaniesRequest.mockResolvedValue({ data: empresas });
  vi.mocked(useAppContext).mockReturnValue({ company: ACTIVA, selectCompany });
  ubicacion = ubicacionFalsa(pathname);
  Object.defineProperty(window, 'location', {
    value: ubicacion,
    writable: true,
    configurable: true,
  });
  return selectCompany;
};

const renderSelector = () =>
  render(
    <MemoryRouter initialEntries={['/inicio']}>
      <Routes>
        <Route path="/inicio" element={<CompanySwitcher />} />
        <Route path="/select-company" element={<p>Pantalla de selección</p>} />
      </Routes>
    </MemoryRouter>,
  );

const abrirMenu = async (usuario) => {
  await usuario.click(screen.getByRole('button', { name: 'Acme' }));
  await screen.findByRole('menu');
};

describe('CompanySwitcher', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    ubicacionOriginal = window.location;
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      value: ubicacionOriginal,
      writable: true,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('lista las otras empresas de la cuenta', async () => {
    const usuario = userEvent.setup();
    preparar();
    renderSelector();

    await abrirMenu(usuario);

    expect(await screen.findByRole('menuitem', { name: /Beta/ })).toBeTruthy();
  });

  it('con una sola empresa, dice que solo pertenece a esta y no muestra el error', async () => {
    const usuario = userEvent.setup();
    preparar({ empresas: [ACTIVA] });
    renderSelector();

    await abrirMenu(usuario);

    expect(await screen.findByText('Solo perteneces a esta empresa.')).toBeTruthy();
    expect(screen.queryByText('No se pudo cargar la lista.')).toBeNull();
  });

  it('si no se pudo cargar, muestra el error de carga y no el mensaje de empresa única', async () => {
    const usuario = userEvent.setup();
    preparar();
    myCompaniesRequest.mockRejectedValue(new Error('red'));
    renderSelector();

    await abrirMenu(usuario);

    expect(await screen.findByText('No se pudo cargar la lista.')).toBeTruthy();
    expect(screen.queryByText('Solo perteneces a esta empresa.')).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('No se pudieron cargar tus empresas.');
  });

  it('"Crear empresa" lleva al selector donde está el alta', async () => {
    const usuario = userEvent.setup();
    preparar();
    renderSelector();

    await abrirMenu(usuario);
    await usuario.click(await screen.findByRole('menuitem', { name: 'Crear empresa' }));

    expect(await screen.findByText('Pantalla de selección')).toBeTruthy();
  });

  it('un Admin que estaba en el panel vuelve a /manager según la sesión nueva', async () => {
    const usuario = userEvent.setup();
    const selectCompany = preparar({ pathname: '/manager/employees' });
    selectCompany.mockResolvedValue({ user: { roles: ['Admin'] } });
    renderSelector();

    await abrirMenu(usuario);
    await usuario.click(await screen.findByRole('menuitem', { name: /Beta/ }));

    await waitFor(() => expect(ubicacion.href).toBe('/manager'));
    expect(selectCompany).toHaveBeenCalledWith(2);
    expect(anunciarCambioDeEmpresa).toHaveBeenCalledWith(2);
  });

  it('si la sesión nueva no es de Admin, va a su perfil aunque estuviera en el panel', async () => {
    const usuario = userEvent.setup();
    const selectCompany = preparar({ pathname: '/manager/employees' });
    selectCompany.mockResolvedValue({ user: { roles: ['Employee'] } });
    renderSelector();

    await abrirMenu(usuario);
    await usuario.click(await screen.findByRole('menuitem', { name: /Beta/ }));

    await waitFor(() => expect(ubicacion.href).toBe('/my-profile'));
  });

  it('un Admin que estaba fuera del panel va a su perfil', async () => {
    const usuario = userEvent.setup();
    const selectCompany = preparar({ pathname: '/my-profile' });
    selectCompany.mockResolvedValue({ user: { roles: ['Admin'] } });
    renderSelector();

    await abrirMenu(usuario);
    await usuario.click(await screen.findByRole('menuitem', { name: /Beta/ }));

    await waitFor(() => expect(ubicacion.href).toBe('/my-profile'));
  });

  it('si el cambio falla avisa y no redirige', async () => {
    const usuario = userEvent.setup();
    const selectCompany = preparar({ pathname: '/manager' });
    selectCompany.mockRejectedValue(new Error('sin permiso'));
    renderSelector();

    await abrirMenu(usuario);
    await usuario.click(await screen.findByRole('menuitem', { name: /Beta/ }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('No se pudo cambiar de empresa.'));
    expect(ubicacion.href).toBe('http://localhost/manager');
    expect(anunciarCambioDeEmpresa).not.toHaveBeenCalled();
  });

  it('elegir la empresa activa solo cierra el menú', async () => {
    const usuario = userEvent.setup();
    const selectCompany = preparar();
    renderSelector();

    await abrirMenu(usuario);
    await usuario.click(await screen.findByRole('menuitem', { name: /Acme/ }));

    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(selectCompany).not.toHaveBeenCalled();
  });
});
