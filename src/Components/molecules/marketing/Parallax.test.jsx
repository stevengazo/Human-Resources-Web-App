import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Parallax from './Parallax';

describe('Parallax', () => {
  it('Parallax_Render_MuestraElContenidoYAplicaLaClase', () => {
    render(
      <Parallax className="capa">
        <span>Maqueta</span>
      </Parallax>
    );
    const contenido = screen.getByText('Maqueta');
    expect(contenido).toBeInTheDocument();
    expect(contenido.parentElement).toHaveClass('capa');
  });
});
