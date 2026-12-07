import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import toast from 'react-hot-toast';

import AcceptInvitePage from './AcceptInvitePage';
import {
  acceptInviteRequest,
  getInvitePreviewRequest,
} from '../api/invitationsApi';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('../api/invitationsApi', () => ({
  acceptInviteRequest: vi.fn(),
  getInvitePreviewRequest: vi.fn(),
}));

const SIN_CUENTA = { email: 'nueva@acme.test', companyName: 'Acme', accountExists: false };
const CON_CUENTA = { email: 'ana@acme.test', companyName: 'Acme', accountExists: true };

const renderPagina = () =>
  render(
    <MemoryRouter initialEntries={['/invite/tok-1']}>
      <Routes>
        <Route path="/invite/:token" element={<AcceptInvitePage />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>
    </MemoryRouter>,
  );

const botonUnirme = () => screen.getByRole('button', { name: 'Unirme a la empresa' });

describe('AcceptInvitePage — contraseña con reglas en vivo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    getInvitePreviewRequest.mockResolvedValue({ data: SIN_CUENTA });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra las cinco reglas pendientes al empezar', async () => {
    renderPagina();

    expect(await screen.findByRole('list', { name: 'Requisitos de la contraseña' })).toBeTruthy();
    expect(screen.getByText('Al menos 6 caracteres')).toBeTruthy();
    expect(screen.getByText('Un número')).toBeTruthy();
    expect(screen.getByText('Una letra mayúscula')).toBeTruthy();
    expect(screen.getByText('Una letra minúscula')).toBeTruthy();
    expect(screen.getByText('Un símbolo, como ! # o *')).toBeTruthy();
    expect(screen.getAllByText('(pendiente)')).toHaveLength(5);
  });

  it('marca cada regla en cuanto se cumple', async () => {
    const usuario = userEvent.setup();
    renderPagina();
    const campo = await screen.findByLabelText('Contraseña');

    await usuario.type(campo, 'abc');
    expect(screen.getAllByText('(cumplido)')).toHaveLength(1); // solo minúscula

    await usuario.clear(campo);
    await usuario.type(campo, 'Abcdef1!');
    expect(screen.getAllByText('(cumplido)')).toHaveLength(5);
    expect(screen.queryByText('(pendiente)')).toBeNull();
  });

  it('no deja enviar mientras falte una regla', async () => {
    const usuario = userEvent.setup();
    renderPagina();
    await screen.findByLabelText('Contraseña');

    await usuario.type(screen.getByLabelText('Nombre'), 'Ana');
    await usuario.type(screen.getByLabelText('Contraseña'), 'abcdef');

    expect(botonUnirme().disabled).toBe(true);
  });

  it('con una contraseña válida envía la invitación y vuelve a login', async () => {
    const usuario = userEvent.setup();
    acceptInviteRequest.mockResolvedValue({ data: {} });
    renderPagina();
    await screen.findByLabelText('Contraseña');

    await usuario.type(screen.getByLabelText('Nombre'), 'Ana');
    await usuario.type(screen.getByLabelText('Contraseña'), 'Abcdef1!');
    expect(botonUnirme().disabled).toBe(false);
    await usuario.click(botonUnirme());

    expect(acceptInviteRequest).toHaveBeenCalledWith({
      token: 'tok-1',
      firstName: 'Ana',
      password: 'Abcdef1!',
    });
    expect(await screen.findByText('Pantalla de login')).toBeTruthy();
    expect(toast.success).toHaveBeenCalledWith('Cuenta creada. Ya puedes iniciar sesión.');
  });

  it('si la API rechaza la aceptación muestra su mensaje y no navega', async () => {
    const usuario = userEvent.setup();
    acceptInviteRequest.mockRejectedValue({
      response: { data: 'Esta invitación ya fue aceptada' },
    });
    renderPagina();
    await screen.findByLabelText('Contraseña');

    await usuario.type(screen.getByLabelText('Nombre'), 'Ana');
    await usuario.type(screen.getByLabelText('Contraseña'), 'Abcdef1!');
    await usuario.click(botonUnirme());

    expect(await screen.findByText('Esta invitación ya fue aceptada')).toBeTruthy();
    expect(screen.queryByText('Pantalla de login')).toBeNull();
  });
});

describe('AcceptInvitePage — cuenta existente y errores', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('si el correo ya tiene cuenta, guarda el token y lleva a iniciar sesión', async () => {
    const usuario = userEvent.setup();
    getInvitePreviewRequest.mockResolvedValue({ data: CON_CUENTA });
    renderPagina();

    await usuario.click(await screen.findByRole('button', { name: 'Iniciar sesión y unirme' }));

    expect(sessionStorage.getItem('rh:pending-invite')).toBe('tok-1');
    expect(await screen.findByText('Pantalla de login')).toBeTruthy();
    expect(screen.queryByLabelText('Contraseña')).toBeNull();
  });

  it('si la invitación no existe muestra el motivo', async () => {
    getInvitePreviewRequest.mockRejectedValue({
      response: { data: 'La invitación venció hace días' },
    });
    renderPagina();

    expect(await screen.findByText('La invitación venció hace días')).toBeTruthy();
  });
});
