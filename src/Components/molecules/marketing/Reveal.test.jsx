import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Reveal from './Reveal';

/* framer-motion lee `prefers-reduced-motion` una sola vez por proceso, así
   que se simula el hook en lugar de `matchMedia`. */
const preferencia = vi.hoisted(() => ({ reducido: false }));

vi.mock('framer-motion', async (importOriginal) => ({
  ...(await importOriginal()),
  useReducedMotion: () => preferencia.reducido,
}));

beforeEach(() => {
  preferencia.reducido = false;
});

describe('Reveal', () => {
  it('Reveal_Render_MuestraElContenido', () => {
    render(<Reveal>Hola</Reveal>);
    expect(screen.getByText('Hola')).toBeInTheDocument();
  });

  it('Reveal_Normal_ArrancaOcultoYDesplazado', () => {
    render(<Reveal>Hola</Reveal>);
    const capa = screen.getByTestId('reveal');
    expect(capa.style.opacity).toBe('0');
    expect(capa.style.transform).toContain('translateY(16px)');
  });

  it('Reveal_MovimientoReducido_SoloSeDesvaneceSinDesplazamiento', () => {
    preferencia.reducido = true;
    render(<Reveal delay={0.3}>Hola</Reveal>);
    const capa = screen.getByTestId('reveal');
    expect(capa.style.opacity).toBe('0');
    expect(capa.style.transform).not.toContain('translateY(16px)');
  });
});
