import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';

import EmployeeProfileHeader from './EmployeeProfileHeader';
import EmployeeApi from '../../api/employeesApi';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('../../api/employeesApi', () => ({
  default: {
    deactivateEmployee: vi.fn(),
    activateEmployee: vi.fn(),
  },
}));
vi.mock('../../hooks/useProfilePhoto', () => ({
  useProfilePhoto: () => ({
    url: null,
    tieneFoto: false,
    subiendo: false,
    inputRef: { current: null },
    elegirArchivo: vi.fn(),
    alSeleccionar: vi.fn(),
    quitar: vi.fn(),
  }),
}));
vi.mock('../../hooks/useProfileBackground', () => ({
  useProfileBackground: () => null,
}));
vi.mock('../../utils/perfilPdf', () => ({ descargarPerfilPdf: vi.fn() }));

const ACTIVO = {
  id: 10,
  firstName: 'Ana',
  lastName: 'Mora',
  email: 'ana@acme.test',
  isActive: true,
};
const INACTIVO = { ...ACTIVO, isActive: false };

const renderCabecera = (employee, onEstadoCambiado = vi.fn()) =>
  render(
    <MemoryRouter>
      <EmployeeProfileHeader employee={employee} onEstadoCambiado={onEstadoCambiado} />
    </MemoryRouter>,
  );

/** Abre el menú "Acciones" y elige una opción por su texto. */
const elegirAccion = async (usuario, nombre) => {
  await usuario.click(screen.getByRole('button', { name: /acciones/i }));
  await usuario.click(await screen.findByRole('menuitem', { name: nombre }));
};

describe('EmployeeProfileHeader — quitar o reactivar al colaborador', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('a un colaborador activo se le ofrece "Quitar de la empresa"', async () => {
    const usuario = userEvent.setup();
    renderCabecera(ACTIVO);

    await usuario.click(screen.getByRole('button', { name: /acciones/i }));

    expect(await screen.findByRole('menuitem', { name: 'Quitar de la empresa' })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: /desactivar/i })).toBeNull();
  });

  it('pide confirmación explicando que la cuenta e historial se conservan, sin llamar a la API antes', async () => {
    const usuario = userEvent.setup();
    renderCabecera(ACTIVO);

    await elegirAccion(usuario, 'Quitar de la empresa');

    const dialogo = await screen.findByRole('dialog');
    expect(within(dialogo).getByText(/su cuenta e historial se conservan/i)).toBeTruthy();
    expect(within(dialogo).getByText(/puedes reactivarlo/i)).toBeTruthy();
    expect(EmployeeApi.deactivateEmployee).not.toHaveBeenCalled();
  });

  it('confirmar quita al colaborador, avisa y refresca el expediente', async () => {
    const usuario = userEvent.setup();
    EmployeeApi.deactivateEmployee.mockResolvedValue({ data: {} });
    const onEstadoCambiado = vi.fn();
    renderCabecera(ACTIVO, onEstadoCambiado);

    await elegirAccion(usuario, 'Quitar de la empresa');
    const dialogo = await screen.findByRole('dialog');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Quitar de la empresa' }));

    await waitFor(() => expect(onEstadoCambiado).toHaveBeenCalledTimes(1));
    expect(EmployeeApi.deactivateEmployee).toHaveBeenCalledWith(10);
    expect(toast.success).toHaveBeenCalledWith('Colaborador quitado de la empresa');
  });

  it('cancelar no toca la API ni refresca', async () => {
    const usuario = userEvent.setup();
    const onEstadoCambiado = vi.fn();
    renderCabecera(ACTIVO, onEstadoCambiado);

    await elegirAccion(usuario, 'Quitar de la empresa');
    const dialogo = await screen.findByRole('dialog');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(EmployeeApi.deactivateEmployee).not.toHaveBeenCalled();
    expect(onEstadoCambiado).not.toHaveBeenCalled();
  });

  it('si la API falla muestra su mensaje y no refresca', async () => {
    const usuario = userEvent.setup();
    EmployeeApi.deactivateEmployee.mockRejectedValue({
      response: { data: 'No se puede quitar: tiene una planilla abierta' },
    });
    const onEstadoCambiado = vi.fn();
    renderCabecera(ACTIVO, onEstadoCambiado);

    await elegirAccion(usuario, 'Quitar de la empresa');
    const dialogo = await screen.findByRole('dialog');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Quitar de la empresa' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('No se puede quitar: tiene una planilla abierta'),
    );
    expect(onEstadoCambiado).not.toHaveBeenCalled();
  });

  it('a un colaborador inactivo se le ofrece reactivar y llama a activateEmployee', async () => {
    const usuario = userEvent.setup();
    EmployeeApi.activateEmployee.mockResolvedValue({ data: {} });
    const onEstadoCambiado = vi.fn();
    renderCabecera(INACTIVO, onEstadoCambiado);

    await elegirAccion(usuario, 'Reactivar colaborador');
    const dialogo = await screen.findByRole('dialog');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Reactivar' }));

    await waitFor(() => expect(onEstadoCambiado).toHaveBeenCalledTimes(1));
    expect(EmployeeApi.activateEmployee).toHaveBeenCalledWith(10);
    expect(EmployeeApi.deactivateEmployee).not.toHaveBeenCalled();
  });

  it('muestra el estado Inactivo para quien ya fue quitado', () => {
    renderCabecera(INACTIVO);

    expect(screen.getByText('Inactivo')).toBeTruthy();
  });
});
