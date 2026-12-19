import { describe, expect, it } from 'vitest';
import { Telemetria } from '@/components/sections/Telemetria';
import { STACK_GROUPS } from '@/content/stack';
import { renderWithIntl } from './render';

describe('Telemetria', () => {
  it('acomoda los grupos en columnas CSS que no se parten', () => {
    const { container } = renderWithIntl(<Telemetria />);
    const wrapper = container.querySelector('h3')!.parentElement!.parentElement!;
    expect(wrapper.className).toContain('md:columns-2');
    expect(wrapper.className).toContain('xl:columns-3');
    expect(wrapper.className).not.toContain('grid');
    container.querySelectorAll('h3').forEach((h) => expect(h.parentElement!.className).toContain('break-inside-avoid'));
  });

  it('los chips envueltos quedan alineados a la izquierda', () => {
    const { container } = renderWithIntl(<Telemetria />);
    container.querySelectorAll('li > span:last-child').forEach((s) => expect(s.className).not.toContain('justify-end'));
  });

  it('los chips de uso no llevan relleno ni borde rojo', () => {
    const { container } = renderWithIntl(<Telemetria />);
    const chips = container.querySelectorAll('li a[href^="#p"]');
    expect(chips.length).toBeGreaterThan(0);
    chips.forEach((c) => {
      expect(c.className).not.toMatch(/(^|\s)bg-red/);
      expect(c.className).not.toMatch(/(^|\s)border-red/);
      expect(c.className).toContain('border-asphalt-2');
      expect(c.className).toContain('text-grey');
    });
  });

  it('Frontend va primero', () => {
    expect(STACK_GROUPS[0]).toBe('frontend');
  });
});
