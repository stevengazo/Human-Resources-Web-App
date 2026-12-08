import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScrollProgress from './ScrollProgress';

describe('ScrollProgress', () => {
  it('ScrollProgress_Render_EsDecorativaYArrancaVacia', () => {
    render(<ScrollProgress className="extra" />);
    const barra = screen.getByTestId('scroll-progress');
    expect(barra).toHaveAttribute('aria-hidden', 'true');
    expect(barra).toHaveClass('extra');
    expect(barra.style.transform).toMatch(/scaleX\(0\)/);
  });
});
