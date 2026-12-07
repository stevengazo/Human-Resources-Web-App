import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PageLoader from './PageLoader';

describe('PageLoader', () => {
  it('anuncia que la página se está cargando', () => {
    render(<PageLoader />);
    expect(screen.getByRole('status', { name: 'Cargando página' })).toBeInTheDocument();
  });
});
