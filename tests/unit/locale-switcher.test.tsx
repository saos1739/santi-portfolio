import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';

/** Arma un <main> con secciones cuyo rectángulo controla el test. */
function page(sections: Record<string, { top: number; bottom: number }>) {
  const main = document.createElement('main');
  for (const [id, rect] of Object.entries(sections)) {
    const section = document.createElement('section');
    section.id = id;
    section.getBoundingClientRect = () => ({ ...rect, left: 0, right: 0, width: 0, height: rect.bottom - rect.top, x: 0, y: rect.top, toJSON: () => ({}) });
    main.appendChild(section);
  }
  document.body.appendChild(main);
}

function clickEnglish() {
  render(<LocaleSwitcher current="es" groupLabel="Idioma" names={{ es: 'Español', en: 'English' }} />);
  const link = screen.getByRole('link', { name: 'English' }) as HTMLAnchorElement;
  link.addEventListener('click', (e) => e.preventDefault());
  fireEvent.click(link);
  return new URL(link.href).pathname + new URL(link.href).hash;
}

afterEach(() => {
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

describe('LocaleSwitcher', () => {
  it('un # mal formado no rompe el cambio de idioma', () => {
    page({ inicio: { top: 0, bottom: 800 } });
    window.history.replaceState(null, '', '/es#100%');
    expect(clickEnglish()).toBe('/en');
  });

  it('si la sección del # ya quedó arriba, conserva la que se está viendo', () => {
    page({ 'sobre-mi': { top: -700, bottom: -100 }, proyectos: { top: -200, bottom: 1500 } });
    window.history.replaceState(null, '', '/es#sobre-mi');
    expect(clickEnglish()).toBe('/en#proyectos');
  });

  it('conserva el # cuando su elemento está en pantalla', () => {
    page({ proyectos: { top: 0, bottom: 2000 } });
    window.history.replaceState(null, '', '/es#proyectos');
    expect(clickEnglish()).toBe('/en#proyectos');
  });
});
