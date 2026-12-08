import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import SectionHeading from './SectionHeading';

const props = {
  eyebrow: 'Precios',
  title: 'Pagas por colaborador activo',
  subtitle: 'Sin costo de instalación.',
};

describe('SectionHeading', () => {
  it('SectionHeading_SinEntrada_RenderizaEstaticoSinEstilosDeAnimacion', () => {
    render(<SectionHeading {...props} />);
    const titulo = screen.getByRole('heading', { level: 2, name: props.title });
    expect(titulo.getAttribute('style')).toBeNull();
    expect(screen.getByText(props.eyebrow)).toBeInTheDocument();
    expect(screen.getByText(props.subtitle)).toBeInTheDocument();
  });

  it('SectionHeading_ConEntrada_ElTituloArrancaOculto', () => {
    render(<SectionHeading {...props} entrance />);
    const titulo = screen.getByRole('heading', { level: 2, name: props.title });
    expect(titulo.style.opacity).toBe('0');
  });

  it('SectionHeading_ConEntrada_ElAntetituloSoloSeDesvanece', () => {
    render(<SectionHeading {...props} entrance />);
    const antetitulo = screen.getByText(props.eyebrow);
    expect(antetitulo.style.opacity).toBe('0');
    expect(antetitulo.style.transform).not.toMatch(/translateY\([1-9]/);
  });

  it('SectionHeading_SinBajada_NoLaRenderiza', () => {
    render(<SectionHeading title="Solo título" />);
    expect(screen.queryByText(props.subtitle)).not.toBeInTheDocument();
  });
});
