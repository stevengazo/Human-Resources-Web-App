import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import LandingPage from './LandingPage';

const renderPortada = () =>
  render(
    <HelmetProvider>
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    </HelmetProvider>
  );

describe('LandingPage', () => {
  it('LandingPage_Portada_TituloYBotonesPresentesDesdeElInicio', () => {
    renderPortada();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    // La coreografía no bloquea la interacción: los CTA ya existen como enlaces.
    expect(
      screen.getAllByRole('link', { name: /Solicitar demo/ })[0]
    ).toHaveAttribute('href', '/contacto');
    expect(
      screen.getAllByRole('link', { name: /Ver características/ })[0]
    ).toHaveAttribute('href', '/caracteristicas');
  });

  it('LandingPage_Portada_ElTituloEntraConLaOla', () => {
    renderPortada();
    expect(screen.getByRole('heading', { level: 1 }).style.opacity).toBe('0');
  });
});
