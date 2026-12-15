import { describe, expect, it } from 'vitest';
import { type CarEnv, decideCarMode } from '@/lib/car-mode';

const strong: CarEnv = { reducedMotion: false, saveData: false, deviceMemory: 8, hardwareConcurrency: 8, webgl: true };

describe('decideCarMode', () => {
  it('equipo potente con WebGL → 3d', () => {
    expect(decideCarMode(strong)).toBe('3d');
  });

  it('prefers-reduced-motion → imagen', () => {
    expect(decideCarMode({ ...strong, reducedMotion: true })).toBe('static');
  });

  it('Save-Data activo → imagen', () => {
    expect(decideCarMode({ ...strong, saveData: true })).toBe('static');
  });

  it('4 GB de memoria o menos → imagen', () => {
    expect(decideCarMode({ ...strong, deviceMemory: 4 })).toBe('static');
    expect(decideCarMode({ ...strong, deviceMemory: 2 })).toBe('static');
  });

  it('4 núcleos o menos → imagen', () => {
    expect(decideCarMode({ ...strong, hardwareConcurrency: 4 })).toBe('static');
  });

  it('sin dato de memoria (Safari, Firefox) decide por los núcleos', () => {
    expect(decideCarMode({ ...strong, deviceMemory: undefined, hardwareConcurrency: 8 })).toBe('3d');
    expect(decideCarMode({ ...strong, deviceMemory: undefined, hardwareConcurrency: 2 })).toBe('static');
  });

  it('sin WebGL → imagen', () => {
    expect(decideCarMode({ ...strong, webgl: false })).toBe('static');
  });
});
