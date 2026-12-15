import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sceneRenders = vi.fn();

vi.mock('@/lib/car-mode', () => ({
  decideCarMode: () => '3d',
  readCarEnv: () => ({ reducedMotion: false, saveData: false, webgl: true }),
}));

vi.mock('@/components/hero/car3d/CarScene', () => ({
  CarScene: () => {
    sceneRenders();
    throw new Error('WebGL no disponible');
  },
}));

describe('CarStage', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    window.requestIdleCallback = ((cb: IdleRequestCallback) => window.setTimeout(() => cb({} as IdleDeadline), 0)) as typeof window.requestIdleCallback;
  });
  afterEach(() => vi.restoreAllMocks());

  it('si el 3D falla, queda la imagen estática con su alt', async () => {
    const { CarStage } = await import('@/components/hero/CarStage');
    render(<CarStage alt="Auto de carrera rojo y negro con el número 3" />);

    await waitFor(() => expect(sceneRenders).toHaveBeenCalled());
    const image = screen.getByRole('img', { name: 'Auto de carrera rojo y negro con el número 3' });
    expect(image.tagName).toBe('IMG');
    expect(image).toBeVisible();
    expect(image.getAttribute('src')).toContain('auto-3');
  });
});
