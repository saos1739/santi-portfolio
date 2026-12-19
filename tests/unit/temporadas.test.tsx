import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Temporadas } from '@/components/sections/Temporadas';
import { TEMPORADAS } from '@/content/temporadas';
import { renderWithIntl } from './render';

describe('Temporadas', () => {
  it('no lista cursos sueltos, salvo los bootcamps de Codo a Codo', () => {
    renderWithIntl(<Temporadas />);
    expect(screen.queryByText(/Machine Learning/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Salesforce/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Full Stack con Python/)).toBeInTheDocument();
  });

  it('resume los cursos de cada año en un enlace a #certificados con el conteo derivado de los datos', () => {
    renderWithIntl(<Temporadas />);
    const links = screen.getAllByRole('link', { name: /cursos y certificados/ });
    const expected = TEMPORADAS.map(
      (s) => s.items.filter((i) => i.kind === 'cert' && !i.featured).length,
    ).filter((n) => n > 0);
    expect(links).toHaveLength(expected.length);
    links.forEach((link, i) => {
      expect(link).toHaveAttribute('href', '#certificados');
      expect(link).toHaveTextContent(`${expected[i]} cursos`);
    });
  });

  it('el resumen también se traduce al inglés', () => {
    renderWithIntl(<Temporadas />, 'en');
    expect(screen.getAllByRole('link', { name: /courses and certificates/ }).length).toBeGreaterThan(0);
  });

  it('la fecha no se parte y el hito destacado comparte la grilla', () => {
    const { container } = renderWithIntl(<Temporadas />);
    const dates = container.querySelectorAll('li[data-highlight] > span:first-child');
    expect(dates.length).toBeGreaterThan(0);
    dates.forEach((d) => expect(d.className).toContain('whitespace-nowrap'));
    const highlighted = container.querySelector('li[data-highlight="true"]')!;
    expect(highlighted.className).toContain('md:grid-cols-[11rem_minmax(0,1fr)]');
    const classes = highlighted.className.split(/\s+/);
    expect(classes).not.toContain('py-2');
    expect(classes).toContain('py-4');
    // padding horizontal compensado con margen negativo: el texto sigue alineado con las demás filas
    expect(classes).toContain('px-4');
    expect(classes).toContain('-mx-4');
    expect(within(highlighted as HTMLElement).getByText(/Me recibí/)).toBeInTheDocument();
  });
});
