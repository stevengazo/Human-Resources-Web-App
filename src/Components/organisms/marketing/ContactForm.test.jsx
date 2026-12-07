import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import leadsApi from '../../../api/leadsApi';
import ContactForm from './ContactForm';

vi.mock('../../../api/leadsApi', () => ({
  default: { createLead: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const ERROR_GENERICO =
  'No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por correo.';

const errorDeApi = (status, data) =>
  Object.assign(new Error('Request failed'), { response: { status, data } });

const renderizar = () =>
  render(
    <MemoryRouter>
      <ContactForm />
    </MemoryRouter>,
  );

const llenarFormulario = async (user) => {
  await user.type(screen.getByLabelText(/Nombre completo/), 'Ana Rodríguez');
  await user.type(screen.getByLabelText(/^Empresa/), 'Grupo Demo');
  await user.type(screen.getByLabelText(/Correo electrónico/), 'ana@demo.com');
  await user.selectOptions(
    screen.getByLabelText(/Cantidad de colaboradores/),
    '26 a 100 colaboradores',
  );
};

const enviar = async (user) =>
  user.click(screen.getByRole('button', { name: /Solicitar demostración/ }));

describe('ContactForm — envío a la API', () => {
  let user;

  beforeEach(() => {
    vi.clearAllMocks();
    user = userEvent.setup();
  });

  it('envía los datos mapeados y muestra la confirmación si la API responde bien', async () => {
    leadsApi.createLead.mockResolvedValue({
      message: '¡Gracias! Te contactaremos pronto.',
    });
    renderizar();

    await llenarFormulario(user);
    await enviar(user);

    expect(leadsApi.createLead).toHaveBeenCalledTimes(1);
    expect(leadsApi.createLead).toHaveBeenCalledWith({
      name: 'Ana Rodríguez',
      company: 'Grupo Demo',
      email: 'ana@demo.com',
      phone: null,
      companySize: '26 a 100 colaboradores',
      message: null,
      website: '',
    });
    expect(await screen.findByText('Recibimos tu solicitud')).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith('¡Gracias! Te contactaremos pronto.');
  });

  it('envía el campo trampa vacío aunque el formulario lo tenga en su estado', async () => {
    leadsApi.createLead.mockResolvedValue({ message: 'ok' });
    renderizar();

    await llenarFormulario(user);
    await enviar(user);

    await screen.findByText('Recibimos tu solicitud');
    expect(leadsApi.createLead.mock.calls[0][0].website).toBe('');
  });

  it('el campo trampa no es alcanzable con el teclado ni visible para lectores de pantalla', () => {
    renderizar();

    const trampa = document.getElementById('website');

    expect(trampa).toHaveAttribute('tabindex', '-1');
    expect(trampa).toHaveAttribute('autocomplete', 'off');
    expect(trampa.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByRole('textbox', { name: /Sitio web/ })).toBeNull();
  });

  it('muestra el texto de error de la API (429) y no marca el envío como hecho', async () => {
    const textoDe429 = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
    leadsApi.createLead.mockRejectedValue(errorDeApi(429, textoDe429));
    renderizar();

    await llenarFormulario(user);
    await enviar(user);

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(toast.error).toHaveBeenCalledWith(textoDe429);
    expect(screen.queryByText('Recibimos tu solicitud')).toBeNull();
    expect(
      screen.getByRole('button', { name: /Solicitar demostración/ }),
    ).toBeEnabled();
  });

  it('muestra el título del ProblemDetails cuando la validación falla (400)', async () => {
    leadsApi.createLead.mockRejectedValue(
      errorDeApi(400, {
        title: 'Hay datos inválidos.',
        errors: { Email: ['El correo no es válido.'] },
      }),
    );
    renderizar();

    await llenarFormulario(user);
    await enviar(user);

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(toast.error).toHaveBeenCalledWith('Hay datos inválidos.');
  });

  it('muestra el mensaje por defecto si la API falla sin cuerpo legible', async () => {
    leadsApi.createLead.mockRejectedValue(errorDeApi(500, undefined));
    renderizar();

    await llenarFormulario(user);
    await enviar(user);

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(toast.error).toHaveBeenCalledWith(ERROR_GENERICO);
  });
});
