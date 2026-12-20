import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GlobalNotFound from '@/app/not-found';

describe('404 fuera de /es y /en', () => {
  it('está en español y lleva de vuelta al inicio', () => {
    render(<GlobalNotFound />, { container: document.documentElement });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fuera de pista');
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/es');
    expect(screen.queryByText(/could not be found/i)).toBeNull();
  });
});
