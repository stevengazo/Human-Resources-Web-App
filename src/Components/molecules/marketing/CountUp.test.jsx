import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import CountUp from './CountUp';

const estado = vi.hoisted(() => ({ reducido: false, visible: false }));

vi.mock('framer-motion', async (importOriginal) => ({
  ...(await importOriginal()),
  useReducedMotion: () => estado.reducido,
  useInView: () => estado.visible,
}));

beforeEach(() => {
  estado.reducido = false;
  estado.visible = false;
});

describe('CountUp', () => {
  it('CountUp_FueraDeVista_ArrancaEnCeroPeroAnunciaElValorFinal', () => {
    render(<CountUp valor="30+" />);
    expect(screen.getByText('0+')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('30+')).toHaveClass('sr-only');
  });

  it('CountUp_MovimientoReducido_MuestraElValorFinalSinAnimar', () => {
    estado.reducido = true;
    render(<CountUp valor="100%" />);
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
    expect(screen.getAllByText('100%')).toHaveLength(2);
  });

  it('CountUp_SinNumero_MuestraElTextoTalCual', () => {
    render(<CountUp valor="Ilimitado" />);
    expect(screen.getAllByText('Ilimitado')).toHaveLength(2);
  });

  it('CountUp_AlEntrarEnVista_LlegaAlValorFinal', async () => {
    estado.visible = true;
    render(<CountUp valor="11" duracion={0.05} />);
    const visible = screen
      .getAllByText(/\d+/)
      .find((n) => n.getAttribute('aria-hidden'));
    await vi.waitFor(() => expect(visible.textContent).toBe('11'));
  });
});
