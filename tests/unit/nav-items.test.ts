import { describe, expect, it } from 'vitest';
import es from '../../messages/es.json';
import { NAV_ITEMS } from '@/components/layout/nav-items';

describe('NAV_ITEMS', () => {
  it('la barra tiene 5 links: Sobre mí, Proyectos, Stack, Formación y Contacto', () => {
    const labels = NAV_ITEMS.map((item) => (es.nav as unknown as Record<string, string>)[item.key]);
    expect(labels).toEqual(['Sobre mí', 'Proyectos', 'Stack', 'Formación', 'Contacto']);
  });
});
