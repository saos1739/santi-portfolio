import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Number3 } from '@/components/brand/Number3';
import { N3_HEIGHT, N3_WIDTH } from '@/components/brand/number3-shape';

describe('Number3', () => {
  it('con title es una imagen con ese nombre', () => {
    render(<Number3 title="Número 3" />);
    expect(screen.getByRole('img', { name: 'Número 3' })).toBeTruthy();
  });

  it('sin title es decorativo (aria-hidden)', () => {
    const { container } = render(<Number3 />);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('svg')?.getAttribute('role')).toBeNull();
  });

  it('por defecto dibuja contorno hueso y luego el relleno rojo', () => {
    const { container } = render(<Number3 />);
    const polys = container.querySelectorAll('polygon');
    expect(polys).toHaveLength(2);
    expect(polys[0].getAttribute('stroke')).toBe('#F2EEE6');
    expect(polys[0].getAttribute('fill')).toBe('none');
    expect(polys[1].getAttribute('fill')).toBe('#E10600');
  });

  it('outline={false} dibuja solo el relleno rojo', () => {
    const { container } = render(<Number3 outline={false} />);
    const polys = container.querySelectorAll('polygon');
    expect(polys).toHaveLength(1);
    expect(polys[0].getAttribute('fill')).toBe('#E10600');
  });

  it('el viewBox sigue la geometría', () => {
    const { container } = render(<Number3 />);
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(`0 0 ${N3_WIDTH} ${N3_HEIGHT}`);
  });
});
