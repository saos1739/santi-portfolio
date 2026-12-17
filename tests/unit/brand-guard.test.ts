import { describe, expect, it } from 'vitest';
import { isBrandSafe } from '@/lib/brand-guard';

describe('isBrandSafe', () => {
  it('rechaza categorías, entes, marcas, pilotos y el 86', () => {
    for (const text of [
      'Final del Turismo Carretera',
      'cronometraje oficial de la ACTC',
      'Fritzler vs. Canapino',
      'un Chevrolet Camaro',
      'el auto 86',
      'Fórmula 1 en Monza',
    ]) {
      expect(isBrandSafe(text), text).toBe(false);
    }
  });

  it('deja pasar texto común (y números que no son el 86)', () => {
    for (const text of ['App de rutas accesibles con IA', 'Análisis de datos de carreras en La Plata', 'versión 1.86.0', 'P3 del 2026']) {
      expect(isBrandSafe(text), text).toBe(true);
    }
  });
});
