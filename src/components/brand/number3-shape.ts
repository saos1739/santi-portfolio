/**
 * Geometría del 3 propio, "doble contorno": un 3 angular rojo y, detrás, el mismo 3 un poco más
 * grande y corrido arriba a la izquierda, solo con contorno hueso. Itálica de 14°.
 * Una sola fuente para el SVG, los íconos, la imagen de Open Graph y la textura del auto 3D.
 *
 * Los puntos se dan ya inclinados y trasladados al viewBox, así cada uso dibuja sin transformaciones.
 */

/** El 3 en una caja de 100×140, antes de inclinarlo. */
const BASE: readonly (readonly [number, number])[] = [
  [0, 0], [88, 0], [100, 12], [100, 58], [90, 70], [100, 82], [100, 128], [88, 140],
  [0, 140], [0, 114], [74, 114], [74, 83], [30, 83], [30, 57], [74, 57], [74, 26], [0, 26],
];

const SKEW = Math.tan((14 * Math.PI) / 180);
const CENTER = [50, 70] as const;
/** Contorno de atrás: 1,08× sobre el centro, corrido 7 px arriba a la izquierda. */
const OUTLINE = { scale: 1.08, dx: -7, dy: -7 } as const;
export const N3_OUTLINE_WIDTH = 5;

type Point = readonly [number, number];

function place(scale: number, dx: number, dy: number): Point[] {
  return BASE.map(([x, y]) => {
    const sx = CENTER[0] + (x - CENTER[0]) * scale + dx;
    const sy = CENTER[1] + (y - CENTER[1]) * scale + dy;
    return [sx - SKEW * sy, sy] as const;
  });
}

const rawFill = place(1, 0, 0);
const rawOutline = place(OUTLINE.scale, OUTLINE.dx, OUTLINE.dy);
const all = [...rawFill, ...rawOutline];
const PAD = N3_OUTLINE_WIDTH / 2 + 2;
const minX = Math.min(...all.map(([x]) => x)) - PAD;
const minY = Math.min(...all.map(([, y]) => y)) - PAD;
const round = (n: number) => Math.round(n * 10) / 10;
const shift = (points: Point[]) => points.map(([x, y]) => [round(x - minX), round(y - minY)] as const);

/** Puntos del 3 rojo (relleno), en coordenadas del viewBox. */
export const N3_FILL_POINTS = shift(rawFill);
/** Puntos del contorno hueso de atrás, en coordenadas del viewBox. */
export const N3_OUTLINE_POINTS = shift(rawOutline);

export const N3_WIDTH = Math.ceil(Math.max(...all.map(([x]) => x)) + PAD - minX);
export const N3_HEIGHT = Math.ceil(Math.max(...all.map(([, y]) => y)) + PAD - minY);

/** `points` para un <polygon>. */
export const toPoints = (points: readonly Point[]) => points.map(([x, y]) => `${x},${y}`).join(' ');
/** `d` para un <path> o Path2D. */
export const toPath = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${x} ${y}`).join('L')}Z`;

export const N3_RED = '#E10600';
export const N3_BONE = '#F2EEE6';
