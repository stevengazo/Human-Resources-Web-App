import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';
import { useAppContext } from '../context/AppContext';
import { loginRequest } from '../api/authApi';

vi.mock('../context/AppContext', () => ({ useAppContext: vi.fn() }));
vi.mock('../api/authApi', () => ({
  loginRequest: vi.fn(),
  googleAuthRequest: vi.fn(),
}));
vi.mock('../Components/molecules/GoogleButton', () => ({
  default: () => null,
}));

const enviarFormulario = async () => {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByPlaceholderText('usuario@empresa.com'), 'ana@acme.com');
  await usuario.type(screen.getByPlaceholderText('••••••••'), 'clave');
  await usuario.click(screen.getByRole('button', { name: /Entrar/ }));
};

const renderLogin = () =>
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

describe('LoginPage — mensajes de error', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(useAppContext).mockReturnValue({ beginCompanySelection: vi.fn() });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el mensaje genérico cuando las credenciales son inválidas', async () => {
    vi.mocked(loginRequest).mockRejectedValue({
      response: { status: 401, data: 'Credenciales inválidas' },
    });

    renderLogin();
    await enviarFormulario();

    expect(await screen.findByText('Usuario o contraseña incorrectos')).toBeTruthy();
  });

  it('muestra el motivo que devuelve la API cuando la cuenta está desactivada', async () => {
    vi.mocked(loginRequest).mockRejectedValue({
      response: { status: 401, data: 'La cuenta está desactivada' },
    });

    renderLogin();
    await enviarFormulario();

    expect(await screen.findByText('La cuenta está desactivada')).toBeTruthy();
    expect(screen.queryByText('Usuario o contraseña incorrectos')).toBeNull();
  });

  it('avisa de falta de conexión cuando el servidor no responde', async () => {
    vi.mocked(loginRequest).mockRejectedValue({
      request: {},
      code: 'ERR_NETWORK',
      message: 'Network Error',
    });

    renderLogin();
    await enviarFormulario();

    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeTruthy();
  });
});
