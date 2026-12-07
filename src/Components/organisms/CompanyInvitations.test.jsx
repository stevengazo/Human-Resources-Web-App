import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';

import CompanyInvitations from './CompanyInvitations';
import RolesApi from '../../api/roles';
import {
  createInvitationRequest,
  listInvitationsRequest,
  resendInvitationRequest,
  revokeInvitationRequest,
} from '../../api/invitationsApi';
import { copiarAlPortapapeles } from '../../utils/portapapeles';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('../../api/roles', () => ({ default: { getAll: vi.fn() } }));
vi.mock('../../api/invitationsApi', () => ({
  createInvitationRequest: vi.fn(),
  listInvitationsRequest: vi.fn(),
  resendInvitationRequest: vi.fn(),
  revokeInvitationRequest: vi.fn(),
}));
vi.mock('../../utils/portapapeles', () => ({
  copiarAlPortapapeles: vi.fn(),
}));

const LINK = 'https://app.test/invite/abc123';

const INVITACIONES = [
  {
    companyInvitationId: 1,
    email: 'pendiente@acme.test',
    role: 'Admin',
    invitedBy: 'Dora',
    expiresAt: '2030-01-10T00:00:00',
    status: 'Pendiente',
  },
  {
    companyInvitationId: 2,
    email: 'vencida@acme.test',
    role: null,
    invitedBy: 'Dora',
    expiresAt: '2020-01-10T00:00:00',
    status: 'Vencida',
  },
  {
    companyInvitationId: 3,
    email: 'aceptada@acme.test',
    role: null,
    invitedBy: 'Dora',
    expiresAt: '2020-01-10T00:00:00',
    status: 'Aceptada',
  },
];

const invitar = async (usuario, correo) => {
  await usuario.type(screen.getByLabelText('Correo'), correo);
  await usuario.click(screen.getByRole('button', { name: 'Invitar' }));
};

describe('CompanyInvitations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    RolesApi.getAll.mockResolvedValue({ data: [{ id: 1, name: 'Admin' }] });
    listInvitationsRequest.mockResolvedValue({ data: INVITACIONES });
    copiarAlPortapapeles.mockResolvedValue(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra un mensaje cuando no hay invitaciones', async () => {
    listInvitationsRequest.mockResolvedValue({ data: [] });

    render(<CompanyInvitations />);

    expect(await screen.findByText('Todavía no invitaste a nadie.')).toBeTruthy();
  });

  it('ofrece Reenviar para pendientes y vencidas, pero no para aceptadas', async () => {
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');

    expect(screen.getByRole('button', { name: 'Reenviar invitación a pendiente@acme.test' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reenviar invitación a vencida@acme.test' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reenviar invitación a aceptada@acme.test' })).toBeNull();
  });

  it('solo las pendientes ofrecen revocar', async () => {
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');

    expect(screen.getByRole('button', { name: 'Revocar invitación a pendiente@acme.test' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Revocar invitación a vencida@acme.test' })).toBeNull();
  });

  it('con correo enviado solo avisa y no muestra el link', async () => {
    const usuario = userEvent.setup();
    createInvitationRequest.mockResolvedValue({
      data: { inviteLink: LINK, emailEnviado: true },
    });
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');

    await invitar(usuario, 'nueva@acme.test');

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Invitación enviada a nueva@acme.test'),
    );
    expect(createInvitationRequest).toHaveBeenCalledWith({ email: 'nueva@acme.test', role: '' });
    expect(screen.queryByRole('region', { name: 'Link de invitación' })).toBeNull();
    expect(copiarAlPortapapeles).not.toHaveBeenCalled();
  });

  it('si el correo falla y se copió, muestra el link en un campo de solo lectura y avisa copiado', async () => {
    const usuario = userEvent.setup();
    createInvitationRequest.mockResolvedValue({
      data: { inviteLink: LINK, emailEnviado: false },
    });
    copiarAlPortapapeles.mockResolvedValue(true);
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');

    await invitar(usuario, 'nueva@acme.test');

    const seccion = await screen.findByRole('region', { name: 'Link de invitación' });
    const campo = within(seccion).getByDisplayValue(LINK);
    expect(campo.readOnly).toBe(true);
    expect(copiarAlPortapapeles).toHaveBeenCalledWith(LINK);
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('quedó copiado'), expect.anything());
    expect(within(seccion).getByRole('button', { name: 'Copiado' })).toBeTruthy();
  });

  it('si el correo falla y no se pudo copiar, no dice copiado y deja el link para copiarlo a mano', async () => {
    const usuario = userEvent.setup();
    createInvitationRequest.mockResolvedValue({
      data: { inviteLink: LINK, emailEnviado: false },
    });
    copiarAlPortapapeles.mockResolvedValue(false);
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');

    await invitar(usuario, 'nueva@acme.test');

    const seccion = await screen.findByRole('region', { name: 'Link de invitación' });
    expect(within(seccion).getByDisplayValue(LINK)).toBeTruthy();
    expect(within(seccion).getByRole('button', { name: 'Copiar link' })).toBeTruthy();
    expect(toast.error).toHaveBeenCalledWith(
      expect.stringContaining('Cópialo a mano'),
      expect.anything(),
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('el botón Copiar solo confirma cuando el portapapeles lo acepta', async () => {
    const usuario = userEvent.setup();
    createInvitationRequest.mockResolvedValue({
      data: { inviteLink: LINK, emailEnviado: false },
    });
    copiarAlPortapapeles.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');
    await invitar(usuario, 'nueva@acme.test');
    const seccion = await screen.findByRole('region', { name: 'Link de invitación' });

    await usuario.click(within(seccion).getByRole('button', { name: 'Copiar link' }));

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Link copiado al portapapeles'),
    );
    expect(within(seccion).getByRole('button', { name: 'Copiado' })).toBeTruthy();
  });

  it('Copiar que falla avisa y no confirma la copia', async () => {
    const usuario = userEvent.setup();
    createInvitationRequest.mockResolvedValue({
      data: { inviteLink: LINK, emailEnviado: false },
    });
    copiarAlPortapapeles.mockResolvedValue(false);
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');
    await invitar(usuario, 'nueva@acme.test');
    const seccion = await screen.findByRole('region', { name: 'Link de invitación' });

    await usuario.click(within(seccion).getByRole('button', { name: 'Copiar link' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('No se pudo copiar. Selecciona el link y cópialo a mano.'),
    );
    expect(toast.success).not.toHaveBeenCalledWith('Link copiado al portapapeles');
  });

  it('reenviar una invitación vencida genera un link nuevo', async () => {
    const usuario = userEvent.setup();
    resendInvitationRequest.mockResolvedValue({
      data: { inviteLink: LINK, emailEnviado: true },
    });
    render(<CompanyInvitations />);
    await screen.findByText('vencida@acme.test');

    await usuario.click(
      screen.getByRole('button', { name: 'Reenviar invitación a vencida@acme.test' }),
    );

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Invitación reenviada'));
    expect(resendInvitationRequest).toHaveBeenCalledWith(2);
  });

  it('revocar pide confirmación y luego revoca', async () => {
    const usuario = userEvent.setup();
    revokeInvitationRequest.mockResolvedValue({});
    render(<CompanyInvitations />);
    await screen.findByText('pendiente@acme.test');

    await usuario.click(
      screen.getByRole('button', { name: 'Revocar invitación a pendiente@acme.test' }),
    );
    const dialogo = await screen.findByRole('dialog');
    await usuario.click(within(dialogo).getByRole('button', { name: 'Revocar' }));

    await waitFor(() => expect(revokeInvitationRequest).toHaveBeenCalledWith(1));
    expect(toast.success).toHaveBeenCalledWith('Invitación revocada');
  });
});
