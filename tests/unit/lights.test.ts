import { describe, expect, it } from 'vitest';
import { LIGHTS_KEY, markLightsSeen, shouldPlayLights } from '@/lib/lights';

const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => {
      data[key] = value;
    },
    data,
  };
};

const throwing = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
};

describe('shouldPlayLights', () => {
  it('se reproduce en la primera visita', () => {
    expect(shouldPlayLights({ reducedMotion: false, storage: memory() })).toBe(true);
  });

  it('no se repite si ya se vio', () => {
    expect(shouldPlayLights({ reducedMotion: false, storage: memory({ [LIGHTS_KEY]: '1' }) })).toBe(false);
  });

  it('no se reproduce con movimiento reducido', () => {
    expect(shouldPlayLights({ reducedMotion: true, storage: memory() })).toBe(false);
  });

  it('sin storage disponible se reproduce', () => {
    expect(shouldPlayLights({ reducedMotion: false, storage: null })).toBe(true);
  });

  it('si leer el storage lanza un error, se reproduce sin propagarlo', () => {
    expect(shouldPlayLights({ reducedMotion: false, storage: throwing })).toBe(true);
  });
});

describe('markLightsSeen', () => {
  it('guarda la marca', () => {
    const storage = memory();
    markLightsSeen(storage);
    expect(storage.data[LIGHTS_KEY]).toBe('1');
  });

  it('no lanza si escribir falla', () => {
    expect(() => markLightsSeen(throwing)).not.toThrow();
  });

  it('no lanza sin storage', () => {
    expect(() => markLightsSeen(null)).not.toThrow();
  });
});
