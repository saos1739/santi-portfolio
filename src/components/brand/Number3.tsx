import type { SVGProps } from 'react';
import {
  N3_BONE,
  N3_FILL_POINTS,
  N3_HEIGHT,
  N3_OUTLINE_POINTS,
  N3_OUTLINE_WIDTH,
  N3_RED,
  N3_WIDTH,
  toPoints,
} from './number3-shape';

type Props = Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'> & {
  className?: string;
  /** Si se pasa, el SVG se anuncia como imagen con ese nombre; si no, es decorativo. */
  title?: string;
  /** Dibuja el contorno hueso de atrás. Apagarlo en tamaños chicos (< 48 px). */
  outline?: boolean;
};

/** El número 3 propio: un 3 angular rojo con un segundo 3 en contorno hueso detrás. */
export function Number3({ className, title, outline = true, ...box }: Props) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };

  return (
    <svg viewBox={`0 0 ${N3_WIDTH} ${N3_HEIGHT}`} className={className} focusable="false" {...box} {...a11y}>
      {outline && (
        <polygon
          points={toPoints(N3_OUTLINE_POINTS)}
          fill="none"
          stroke={N3_BONE}
          strokeWidth={N3_OUTLINE_WIDTH}
          strokeLinejoin="miter"
        />
      )}
      <polygon points={toPoints(N3_FILL_POINTS)} fill={N3_RED} />
    </svg>
  );
}
