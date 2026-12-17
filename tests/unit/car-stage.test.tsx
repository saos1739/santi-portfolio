import { act, render, screen, waitFor } from '@testing-library/react';
import { LIGHTS_KEY } from '@/lib/lights';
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
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sceneRenders.mockClear();
  });

  it('si el 3D falla, queda la imagen estática con su alt', async () => {
    localStorage.setItem(LIGHTS_KEY, '1');
    const { CarStage } = await import('@/components/hero/CarStage');
    render(<CarStage alt="Auto de carrera rojo y negro con el número 3" />);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });

    await waitFor(() => expect(sceneRenders).toHaveBeenCalled());
    const image = screen.getByRole('img', { name: 'Auto de carrera rojo y negro con el número 3' });
    expect(image.tagName).toBe('IMG');
    expect(image).toBeVisible();
    expect(image.getAttribute('src')).toContain('auto-3');
  });

  it('sin interacción no carga el 3D: la imagen estática alcanza para mirar', async () => {
    localStorage.setItem(LIGHTS_KEY, '1');
    const { CarStage } = await import('@/components/hero/CarStage');
    render(<CarStage alt="Auto" />);
    await new Promise((r) => setTimeout(r, 50));
    expect(sceneRenders).not.toHaveBeenCalled();
  });

  it('con el semáforo: espera a que se apague y a la primera interacción', async () => {
    const { CarStage } = await import('@/components/hero/CarStage');
    const { LIGHTS_OUT_EVENT } = await import('@/components/hero/StartLights');
    render(<CarStage alt="Auto" />);

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    await new Promise((r) => setTimeout(r, 50));
    expect(sceneRenders).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event(LIGHTS_OUT_EVENT));
    });
    await new Promise((r) => setTimeout(r, 50));
    expect(sceneRenders).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event('pointerdown'));
    });
    await waitFor(() => expect(sceneRenders).toHaveBeenCalled());
  });
});
