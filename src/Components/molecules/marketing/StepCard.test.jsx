import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import StepCard from './StepCard';

describe('StepCard', () => {
  it('StepCard_Render_MuestraNumeroTituloYDuracion', () => {
    render(
      <StepCard
        numero={2}
        titulo="Migración"
        descripcion="Cargamos tus datos."
        duracion="Día 3"
      />
    );
    expect(screen.getByText('Paso 2')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Migración' })
    ).toBeInTheDocument();
    expect(screen.getByText('Día 3')).toBeInTheDocument();
  });

  it('StepCard_SinIcono_MuestraElNumeroEnElIndicador', () => {
    render(<StepCard numero={4} titulo="Arranque" descripcion="…" />);
    expect(screen.getByText('4')).toBeInTheDocument();
  });
});
