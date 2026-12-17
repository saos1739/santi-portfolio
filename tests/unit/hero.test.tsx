import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import es from '../../messages/es.json';

vi.mock('next-intl/server', () => ({
  getTranslations: async ({ namespace }: { namespace: string }) => {
    const ns = (es as Record<string, unknown>)[namespace] as Record<string, unknown>;
    return (key: string) => key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], ns) as string;
  },
}));

async function renderHero() {
  const { Hero } = await import('@/components/hero/Hero');
  return render(await Hero({ locale: 'es' }));
}

describe('Hero', () => {
  it('"Ver proyectos" es el botón principal y "Descargar CV" el secundario', async () => {
    await renderHero();
    const hero = screen.getByRole('region', { name: /Santiago/ });
    expect(within(hero).getByRole('link', { name: 'Ver proyectos' }).dataset.variant).toBe('primary');
    expect(within(hero).getByRole('link', { name: 'Descargar CV' }).dataset.variant).toBe('secondary');
  });

  it('los datos van como texto simple, sin el #3 ni la barra de piano', async () => {
    const { container } = await renderHero();
    expect(screen.getByText(/Técnico Superior en Desarrollo de Software/)).toBeInTheDocument();
    expect(screen.queryByText('#3')).toBeNull();
    expect(container.querySelector('.kerb-stripes')).toBeNull();
  });
});
