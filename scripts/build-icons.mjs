// Genera favicon SVG/PNG y el SVG suelto del número 3 a partir de la misma geometría.
// Uso: node scripts/build-icons.mjs
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const NUMBER3 = `
  <defs>
    <pattern id="k" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
      <rect width="8" height="16" fill="#E10600"/><rect x="8" width="8" height="16" fill="#F2EEE6"/>
    </pattern>
    <mask id="m">
      <g transform="translate(52 0) skewX(-12)">
        <path d="M22 34H92A40 40 0 0 1 92 114H58M58 114H98A47 47 0 0 1 98 208H18" fill="none" stroke="#fff" stroke-width="34"/>
      </g>
    </mask>
  </defs>
  <g mask="url(#m)">
    <rect width="210" height="244" fill="#E10600"/>
    <polygon points="-80,184 280,40 280,76 -80,220" fill="url(#k)"/>
    <path d="M-80 184L280 40M-80 220L280 76" stroke="#0B0B0C" stroke-width="5"/>
  </g>`;

const standalone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 244">${NUMBER3}</svg>\n`;

// Cuadrado con fondo carbono para que el 3 se lea en pestañas claras y oscuras.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect width="256" height="256" rx="48" fill="#0B0B0C"/>
  <svg x="8" y="14" width="210" height="228" viewBox="0 0 210 244" preserveAspectRatio="xMidYMid meet">${NUMBER3}</svg>
</svg>\n`;

await writeFile('public/brand/number3.svg', standalone);
await writeFile('src/app/icon.svg', icon);

const png = (size) => sharp(Buffer.from(icon), { density: 384 }).resize(size, size).png();
await png(180).toFile('src/app/apple-icon.png');
await png(32).toFile('src/app/icon1.png');
await png(512).toFile('public/brand/icon-512.png');
console.log('icons ok');
