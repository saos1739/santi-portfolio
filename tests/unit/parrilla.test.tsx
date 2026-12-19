import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Parrilla } from '@/components/sections/Parrilla';
import { renderWithIntl } from './render';

describe('Parrilla', () => {
  it('sin desfase escalonado', () => {
    const { container } = renderWithIntl(<Parrilla />);
    expect(container.innerHTML).not.toContain('translate-y');
    expect(container.innerHTML).not.toContain('md:pb-28');
  });

  it('P1 va solo y a todo el ancho; P2-P5 en una grilla 2x2 alineada', () => {
    const { container } = renderWithIntl(<Parrilla />);
    const featured = container.querySelector('#p1')!;
    expect(featured.closest('ol')!.querySelectorAll('article')).toHaveLength(1);
    const grid = container.querySelector('#p2')!.closest('ol')!;
    expect(grid.className).toContain('md:grid-cols-2');
    expect(grid.querySelectorAll(':scope > li > article').length).toBe(4);
    for (const n of [2, 3, 4, 5]) expect(grid.querySelector(`#p${n}`)).not.toBeNull();
  });

  it('los links de las filas compactas incluyen el título del proyecto', () => {
    const { container } = renderWithIntl(<Parrilla />);
    for (const n of [6, 7]) {
      const title = container.querySelector(`#p${n}-title`)!.textContent!;
      const links = [...container.querySelectorAll(`#p${n} a`)];
      expect(links.length).toBeGreaterThan(0);
      for (const a of links) expect(a.getAttribute('aria-label')).toMatch(new RegExp(`^(Repositorio|Demo en vivo): ${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    }
  });

  it('mantiene los anclas p1..p7 en orden', () => {
    const { container } = renderWithIntl(<Parrilla />);
    const ids = [...container.querySelectorAll('article')].map((a) => a.id);
    expect(ids).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7']);
    expect(screen.getAllByRole('list').length).toBeGreaterThanOrEqual(3);
  });
});
