import { describe, expect, it } from 'vitest';
import { contrastRatio, TEXT_PAIRS } from '@/lib/contrast';

describe('contrastRatio', () => {
  it('rojo carrera sobre carbono es 3,96:1 (solo texto grande)', () => {
    expect(contrastRatio('#E10600', '#0B0B0C')).toBeCloseTo(3.96, 1);
  });

  it('rojo texto sobre carbono pasa AA para texto chico', () => {
    expect(contrastRatio('#FF3B30', '#0B0B0C')).toBeGreaterThanOrEqual(4.5);
  });

  it('blanco sobre rojo carrera pasa AA', () => {
    expect(contrastRatio('#FFFFFF', '#E10600')).toBeGreaterThanOrEqual(4.5);
  });

  it('blanco hueso sobre carbono supera 15:1', () => {
    expect(contrastRatio('#F2EEE6', '#0B0B0C')).toBeGreaterThanOrEqual(15);
  });

  it('es simétrico respecto del orden de los colores', () => {
    expect(contrastRatio('#0B0B0C', '#F2EEE6')).toBeCloseTo(contrastRatio('#F2EEE6', '#0B0B0C'), 5);
  });
});

describe('TEXT_PAIRS', () => {
  it.each(TEXT_PAIRS)('%s sobre %s cumple %s:1', (fg, bg, min) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(min);
  });
});
