import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Link } from 'react-router-dom';
import PublicNavBar from './PublicNavBar';

const renderConRuta = () =>
  render(
    <MemoryRouter initialEntries={['/precios']}>
      <PublicNavBar />
      <Link to="/contacto">ir a contacto</Link>
    </MemoryRouter>
  );

describe('PublicNavBar', () => {
  it('abre el menú móvil al pulsar "Abrir menú"', async () => {
    const user = userEvent.setup();
    renderConRuta();

    expect(screen.queryByRole('button', { name: 'Cerrar menú' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }));
    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toBeInTheDocument();
  });

  it('cierra el menú móvil al cambiar de ruta', async () => {
    const user = userEvent.setup();
    renderConRuta();

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }));
    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'ir a contacto' }));

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Cerrar menú' })).not.toBeInTheDocument()
    );
  });
});
