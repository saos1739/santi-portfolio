// Genera favicon SVG/PNG y el SVG suelto del número 3 a partir de number3-shape.ts.
// Uso: npx tsx scripts/build-icons.mjs
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import {
  N3_BONE,
  N3_FILL_POINTS,
  N3_HEIGHT,
  N3_OUTLINE_POINTS,
  N3_OUTLINE_WIDTH,
  N3_RED,
  N3_WIDTH,
  toPoints,
} from '../src/components/brand/number3-shape.ts';

const fill = `<polygon points="${toPoints(N3_FILL_POINTS)}" fill="${N3_RED}"/>`;
const outline = `<polygon points="${toPoints(N3_OUTLINE_POINTS)}" fill="none" stroke="${N3_BONE}" stroke-width="${N3_OUTLINE_WIDTH}" stroke-linejoin="miter"/>`;

// SVG suelto (contorno + relleno), usado por la imagen de Open Graph.
const standalone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N3_WIDTH} ${N3_HEIGHT}">${outline}${fill}</svg>\n`;

// Íconos: solo el relleno rojo, centrado sobre carbono. Se recorta a la caja del relleno.
const xs = N3_FILL_POINTS.map(([x]) => x);
const ys = N3_FILL_POINTS.map(([, y]) => y);
const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
const SIZE = 256;
const PAD = 52;
const scale = Math.min((SIZE - 2 * PAD) / (maxX - minX), (SIZE - 2 * PAD) / (maxY - minY));
const tx = (SIZE - (maxX - minX) * scale) / 2 - minX * scale;
const ty = (SIZE - (maxY - minY) * scale) / 2 - minY * scale;
const r = (n) => Math.round(n * 100) / 100;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">
  <rect width="${SIZE}" height="${SIZE}" rx="48" fill="#0B0B0C"/>
  <g transform="translate(${r(tx)} ${r(ty)}) scale(${r(scale)})">${fill}</g>
</svg>\n`;

await writeFile('public/brand/number3.svg', standalone);
await writeFile('src/app/icon.svg', icon);

const png = (size) => sharp(Buffer.from(icon), { density: 384 }).resize(size, size).png();
await png(180).toFile('src/app/apple-icon.png');
await png(32).toFile('src/app/icon1.png');
await png(512).toFile('public/brand/icon-512.png');
console.log('icons ok', N3_WIDTH, N3_HEIGHT);
