import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScrollTrack from './ScrollTrack';

const estado = vi.hoisted(() => ({ reducido: false }));

vi.mock('framer-motion', async (importOriginal) => ({
  ...(await importOriginal()),
  useReducedMotion: () => estado.reducido,
}));

beforeEach(() => {
  estado.reducido = false;
});

describe('ScrollTrack', () => {
  it('ScrollTrack_Render_MuestraLosPasosYUnaLineaDecorativa', () => {
    render(
      <ScrollTrack offset={30}>
        <p>Paso 1</p>
      </ScrollTrack>
    );
    expect(screen.getByText('Paso 1')).toBeInTheDocument();
    const linea = screen.getByTestId('scroll-track');
    expect(linea).toHaveAttribute('aria-hidden', 'true');
    expect(linea.style.left).toBe('30px');
  });

  it('ScrollTrack_MovimientoReducido_LaLineaApareceLlena', () => {
    estado.reducido = true;
    render(
      <ScrollTrack>
        <p>Paso 1</p>
      </ScrollTrack>
    );
    const transform = screen.getByTestId('scroll-track').style.transform;
    expect(transform).not.toMatch(/scaleY\(0\)/);
  });
});
