import * as THREE from 'three';

// Mismo trazo que src/components/brand/Number3.tsx (viewBox 210×244)
const NUMBER3_PATH = 'M22 34H92A40 40 0 0 1 92 114H58M58 114H98A47 47 0 0 1 98 208H18';
const RED = '#E10600';
const BONE = '#F2EEE6';
const CARBON = '#0B0B0C';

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

/** Dibuja el 3 (variante A, Piano) igual que el SVG: trazo rojo con la banda de piano recortada al trazo. */
function drawNumber3(scale: number) {
  const [element, ctx] = canvas(Math.ceil(210 * scale), Math.ceil(244 * scale));
  ctx.scale(scale, scale);

  ctx.save();
  ctx.translate(52, 0);
  ctx.transform(1, 0, Math.tan((-12 * Math.PI) / 180), 1, 0, 0);
  ctx.lineWidth = 34;
  ctx.strokeStyle = RED;
  ctx.stroke(new Path2D(NUMBER3_PATH));
  ctx.restore();

  // lo que sigue solo pinta sobre el trazo (como la máscara del SVG)
  ctx.globalCompositeOperation = 'source-atop';
  const [tile, tileCtx] = canvas(16, 16);
  tileCtx.fillStyle = RED;
  tileCtx.fillRect(0, 0, 8, 16);
  tileCtx.fillStyle = BONE;
  tileCtx.fillRect(8, 0, 8, 16);
  const stripes = ctx.createPattern(tile, 'repeat')!;
  stripes.setTransform(new DOMMatrix().rotate(-24));
  ctx.fillStyle = stripes;
  ctx.beginPath();
  ctx.moveTo(-80, 184);
  ctx.lineTo(280, 40);
  ctx.lineTo(280, 76);
  ctx.lineTo(-80, 220);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = CARBON;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-80, 184);
  ctx.lineTo(280, 40);
  ctx.moveTo(-80, 220);
  ctx.lineTo(280, 76);
  ctx.stroke();
  return element;
}

/** Panel blanco con el 3, para puertas y techo. */
export function createNumberTexture(size = 512) {
  const [element, ctx] = canvas(size, size);
  ctx.fillStyle = BONE;
  ctx.fillRect(0, 0, size, size);
  const scale = (size * 0.8) / 244;
  const number = drawNumber3(scale);
  ctx.drawImage(number, (size - number.width) / 2, (size - number.height) / 2);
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
