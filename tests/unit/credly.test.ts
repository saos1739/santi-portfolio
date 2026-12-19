import { describe, expect, it } from 'vitest';
import { isCredlyUrl } from '@/components/sections/credly';

describe('isCredlyUrl', () => {
  it('acepta credly.com y sus subdominios', () => {
    expect(isCredlyUrl('https://www.credly.com/badges/abc')).toBe(true);
    expect(isCredlyUrl('https://credly.com/badges/abc')).toBe(true);
  });

  it('rechaza otros hosts, incluso los que terminan igual', () => {
    expect(isCredlyUrl('https://openbadgefactory.com/obv3/credentials/x')).toBe(false);
    expect(isCredlyUrl('https://notcredly.com/x')).toBe(false);
    expect(isCredlyUrl('https://credly.com.evil.io/x')).toBe(false);
  });

  it('una URL inválida es false', () => {
    expect(isCredlyUrl('no es una url')).toBe(false);
    expect(isCredlyUrl('')).toBe(false);
  });
});
