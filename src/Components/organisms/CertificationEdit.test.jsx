import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import certificationApi from '../../api/certificationApi';
import CertificationEdit from './CertificationEdit';

vi.mock('../../api/certificationApi', () => ({
  default: { updateCertification: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const certificacion = {
  certificationId: 7,
  name: 'Scrum Master',
  institution: 'Scrum.org',
  emissionDate: '2025-01-10T00:00:00',
  expirationDate: '2027-01-10T00:00:00',
  credentialId: 'SM-123',
  status: 'Vigente',
  description: '',
  userId: 'u-1',
};

describe('CertificationEdit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('al guardar con éxito avisa al padre con OnUpdate y no muestra error', async () => {
    certificationApi.updateCertification.mockResolvedValue({});
    const onUpdate = vi.fn();
    const user = userEvent.setup();

    render(<CertificationEdit item={certificacion} OnUpdate={onUpdate} />);
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(certificationApi.updateCertification).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ certificationId: 7, name: 'Scrum Master' }),
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Certificación actualizada correctamente',
    );
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('si la API falla no llama a OnUpdate y muestra el error', async () => {
    certificationApi.updateCertification.mockRejectedValue(new Error('500'));
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<CertificationEdit item={certificacion} OnUpdate={onUpdate} />);
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Error al actualizar la certificación'),
    );
    expect(onUpdate).not.toHaveBeenCalled();
    consola.mockRestore();
  });

  it('funciona sin OnUpdate (el padre no lo pasa)', async () => {
    certificationApi.updateCertification.mockResolvedValue({});
    const user = userEvent.setup();

    render(<CertificationEdit item={certificacion} />);
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(toast.error).not.toHaveBeenCalled();
  });
});
