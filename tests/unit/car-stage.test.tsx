import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CarStage } from '@/components/hero/CarStage';
import { LIGHTS_OUT_EVENT } from '@/components/hero/StartLights';

describe('CarStage', () => {
  it('muestra el render del auto con su alt y sin 3D', () => {
    const { container } = render(<CarStage alt="Auto de carrera negro y rojo con el número 3" />);
    const image = screen.getByRole('img', { name: 'Auto de carrera negro y rojo con el número 3' });
    expect(image.getAttribute('src')).toContain('auto-3-gemini');
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('cuando se apaga el semáforo, el auto arranca', () => {
    const { container } = render(<CarStage alt="Auto" />);
    const car = container.querySelector('[data-car]') as HTMLElement;
    expect(car.dataset.launched).toBe('false');
    act(() => {
      window.dispatchEvent(new Event(LIGHTS_OUT_EVENT));
    });
    expect(car.dataset.launched).toBe('true');
  });
});
