import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import WipeReveal from './WipeReveal';

const estado = vi.hoisted(() => ({ reducido: false }));

vi.mock('framer-motion', async (importOriginal) => ({
  ...(await importOriginal()),
  useReducedMotion: () => estado.reducido,
}));

beforeEach(() => {
  estado.reducido = false;
});

describe('WipeReveal', () => {
  it('WipeReveal_Normal_ArrancaRecortadoDesdeLaDerecha', () => {
    render(<WipeReveal>Después</WipeReveal>);
    expect(screen.getByText('Después')).toBeInTheDocument();
    expect(screen.getByTestId('wipe-reveal').style.clipPath).toContain('100%');
  });

  it('WipeReveal_MovimientoReducido_SoloSeDesvanece', () => {
    estado.reducido = true;
    render(<WipeReveal>Después</WipeReveal>);
    const capa = screen.getByTestId('wipe-reveal');
    expect(capa.style.clipPath).toBe('');
    expect(capa.style.opacity).toBe('0');
  });
});
