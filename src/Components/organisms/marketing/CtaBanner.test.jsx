import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CtaBanner from './CtaBanner';

const renderBanner = (props) =>
  render(
    <MemoryRouter>
      <CtaBanner {...props} />
    </MemoryRouter>
  );

describe('CtaBanner', () => {
  it('CtaBanner_PorDefecto_MuestraTituloYAmbasLlamadas', () => {
    renderBanner();
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Solicitar demo/ })
    ).toHaveAttribute('href', '/contacto');
    expect(screen.getByRole('link', { name: 'Ver precios' })).toHaveAttribute(
      'href',
      '/precios'
    );
  });

  it('CtaBanner_SinSecundario_SoloMuestraLaLlamadaPrincipal', () => {
    renderBanner({ ctaSecundario: null });
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('CtaBanner_AlEntrar_ArrancaUnPocoMasPequeno', () => {
    renderBanner();
    expect(screen.getByTestId('cta-banner').style.transform).toMatch(
      /scale\(0\.94\)/
    );
  });
});
