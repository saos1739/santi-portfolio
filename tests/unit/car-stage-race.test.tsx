import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LIGHTS_KEY } from '@/lib/lights';

vi.mock('@/lib/car-mode', () => ({
  decideCarMode: () => '3d',
  readCarEnv: () => ({ reducedMotion: false, saveData: false, webgl: true }),
}));

// Como en R3F: el Canvas avisa "listo" en un efecto aunque un hijo del 3D falle al renderizar.
vi.mock('@/components/hero/car3d/CarScene', () => ({
  CarScene: ({ onReady }: { onReady?: () => void }) => {
    setTimeout(() => onReady?.(), 20);
    throw new Error('falla dentro de la escena');
  },
}));

describe('CarStage (falla del 3D después de avisar "listo")', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    window.requestIdleCallback = ((cb: IdleRequestCallback) => window.setTimeout(() => cb({} as IdleDeadline), 0)) as typeof window.requestIdleCallback;
    localStorage.setItem(LIGHTS_KEY, '1');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('la imagen estática sigue visible: un "listo" tardío no la oculta', async () => {
    const { CarStage } = await import('@/components/hero/CarStage');
    render(<CarStage alt="Auto" />);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    await new Promise((r) => setTimeout(r, 120));
    await waitFor(() => expect(screen.getByRole('img', { name: 'Auto' }).className).toContain('opacity-100'));
  });
});
