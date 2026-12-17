import * as THREE from 'three';

import { N3_FILL_POINTS, N3_HEIGHT, N3_OUTLINE_POINTS, N3_OUTLINE_WIDTH, N3_WIDTH, toPath } from '@/components/brand/number3-shape';

const RED = '#E10600';
const BONE = '#F2EEE6';

function canvas(width: number, height: number) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return [element, element.getContext('2d')!] as const;
}

function texture(element: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(element);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** El 3 de doble contorno (misma geometría que el SVG), con su esquina superior izquierda en (x, y). */
function drawNumber3(ctx: CanvasRenderingContext2D, x: number, y: number, height: number) {
  const scale = height / N3_HEIGHT;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'miter';
  ctx.lineWidth = N3_OUTLINE_WIDTH;
  ctx.strokeStyle = BONE;
  ctx.stroke(new Path2D(toPath(N3_OUTLINE_POINTS)));
  ctx.fillStyle = RED;
  ctx.fill(new Path2D(toPath(N3_FILL_POINTS)));
  ctx.restore();
}

/** Franjas diagonales de piano (rojo / hueso) para rellenar un área. */
function kerbPattern(ctx: CanvasRenderingContext2D, stripe: number) {
  const [tile, tileCtx] = canvas(stripe * 2, stripe * 2);
  tileCtx.fillStyle = RED;
  tileCtx.fillRect(0, 0, stripe, stripe * 2);
  tileCtx.fillStyle = BONE;
  tileCtx.fillRect(stripe, 0, stripe, stripe * 2);
  const pattern = ctx.createPattern(tile, 'repeat')!;
  pattern.setTransform(new DOMMatrix().rotate(-35));
  return pattern;
}

type Pt = readonly [number, number];

/** Área que cubre la calcomanía lateral, en coordenadas del auto (x: largo, y: alto). */
export const SIDE_DECAL = { x0: -2.6, x1: 2.6, y0: 0, y1: 1.45 } as const;

/**
 * Calcomanía de un lateral: franja roja diagonal que nace en el guardabarros delantero y corre
 * por la cintura hasta la cola, filete rojo sobre el techo, bloque rojo bajo en la puerta con
 * remate en diagonal, tira de piano en el zócalo y el 3 en la puerta. Todo recortado al perfil.
 * `mirrored` es para el lado izquierdo (el plano está girado 180°): la geometría se espeja, el 3 no.
 */
export function createSideTexture(profile: Pt[], mirrored = false) {
  const { x0, x1, y0, y1 } = SIDE_DECAL;
  const px = 512; // píxeles por unidad
  const [element, ctx] = canvas(Math.round((x1 - x0) * px), Math.round((y1 - y0) * px));
  const X = (x: number) => (mirrored ? x1 - x : x - x0) * px;
  const Y = (y: number) => (y1 - y) * px;
  const poly = (points: Pt[]) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.closePath();
  };

  ctx.save();
  poly(profile);
  ctx.clip();

  // franja de cintura: sube en diagonal desde el paragolpes delantero y sigue recta hasta la cola
  ctx.fillStyle = RED;
  poly([[2.5, 0.42], [2.5, 0.56], [1.28, 0.97], [-2.6, 0.99], [-2.6, 0.89], [1.18, 0.87]]);
  ctx.fill();
  // filete rojo siguiendo el techo (parabrisas, techo y luneta)
  ctx.strokeStyle = RED;
  ctx.lineWidth = 0.075 * px;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ([[1.16, 0.92], [0.34, 1.29], [-0.58, 1.27], [-1.66, 0.86]] as Pt[]).forEach(([x, y], i) =>
    i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)),
  );
  ctx.stroke();
  // bloque rojo bajo, de la rueda trasera hasta antes de la delantera, rematado en diagonal
  ctx.fillStyle = RED;
  poly([[-0.86, 0.34], [0.84, 0.34], [1.0, 0.44], [-0.86, 0.44]]);
  ctx.fill();
  ctx.restore();

  // tira de piano en el zócalo (entre ruedas, fuera del recorte para que llegue al borde)
  ctx.save();
  ctx.fillStyle = kerbPattern(ctx, 0.05 * px);
  poly([[-0.78, 0.235], [0.9, 0.235], [0.98, 0.315], [-0.7, 0.315]]);
  ctx.fill();
  ctx.restore();

  // el 3 en la puerta
  // entre la franja de cintura y el bloque bajo, para que el 3 rojo no se pierda sobre rojo
  const height = 0.4 * px;
  const width = height * (N3_WIDTH / N3_HEIGHT);
  const cx = X(0.08);
  drawNumber3(ctx, cx - width / 2, Y(0.86), height);

  const tex = texture(element);
  return tex;
}

/** Techo: el 3 y la franja roja sobre el borde del parabrisas, sobre fondo transparente. */
export function createRoofTexture(size = 512) {
  const [element, ctx] = canvas(size, size);
  // franja roja del lado del parabrisas (borde derecho de la textura = adelante)
  ctx.fillStyle = RED;
  ctx.fillRect(size * 0.86, 0, size * 0.14, size);
  // el 3 leído desde el costado derecho del auto
  const height = size * 0.62;
  const width = height * (N3_WIDTH / N3_HEIGHT);
  drawNumber3(ctx, (size * 0.86 - width) / 2, (size - height) / 2, height);
  return texture(element);
}

/** Tira de piano (rojo / hueso) que se repite a lo largo. */
export function createKerbTexture(repeat: number) {
  const [element, ctx] = canvas(64, 16);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, 32, 16);
  ctx.fillStyle = BONE;
  ctx.fillRect(32, 0, 32, 16);
  const tex = texture(element);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(repeat, 1);
  return tex;
}

/** Sombra suave bajo el auto (sin sombras reales: más barato). */
export function createShadowTexture(center = 'rgba(0,0,0,0.6)') {
  const [element, ctx] = canvas(256, 128);
  const gradient = ctx.createRadialGradient(128, 64, 8, 128, 64, 124);
  gradient.addColorStop(0, center);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.setTransform(1, 0, 0, 0.5, 0, 32);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(element);
}
