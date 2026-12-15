import { describe, expect, it } from 'vitest';
import { formatPeriod, relativeTime } from '@/lib/format';

describe('formatPeriod', () => {
  it('rango de meses en español', () => {
    expect(formatPeriod('2026-10/2026-11', 'es')).toBe('oct. 2026 – nov. 2026');
  });

  it('rango de meses en inglés', () => {
    expect(formatPeriod('2026-10/2026-11', 'en')).toBe('Oct 2026 – Nov 2026');
  });

  it('rango de años', () => {
    expect(formatPeriod('2023/2024', 'es')).toBe('2023 – 2024');
  });

  it('un mes suelto', () => {
    expect(formatPeriod('2025-12', 'es')).toBe('dic. 2025');
    expect(formatPeriod('2025-12', 'en')).toBe('Dec 2025');
  });

  it('un año suelto', () => {
    expect(formatPeriod('2026', 'en')).toBe('2026');
  });
});

describe('relativeTime', () => {
  const now = new Date('2026-12-15T12:00:00Z');

  it('hace 3 horas', () => {
    expect(relativeTime('2026-12-15T09:00:00Z', now, 'es')).toBe('hace 3 horas');
    expect(relativeTime('2026-12-15T09:00:00Z', now, 'en')).toBe('3 hours ago');
  });

  it('usa días cuando pasó más de un día', () => {
    expect(relativeTime('2026-12-12T12:00:00Z', now, 'en')).toBe('3 days ago');
  });

  it('usa minutos para menos de una hora', () => {
    expect(relativeTime('2026-12-15T11:45:00Z', now, 'es')).toBe('hace 15 minutos');
  });
});
