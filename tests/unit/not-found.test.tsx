import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import NotFound from '@/app/[locale]/not-found';
import { renderWithIntl } from './render';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe('404', () => {
  it('es una página con el estilo del sitio, a la que llega el salto al contenido', () => {
    renderWithIntl(<NotFound />);
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'contenido');
    expect(main).toHaveAttribute('tabindex', '-1');
    expect(main.querySelector('.wrap')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fuera de pista');
    expect(screen.getByRole('link', { name: /volver|inicio/i })).toHaveAttribute('href', '/');
  });
});
