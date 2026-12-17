// Genera public/images/auto-3-negro.webp: levanta /es/car-preview en dev y captura el canvas con fondo transparente.
// Uso: npm run snapshot:car
import { spawn, execSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const PORT = 3200;
const URL = `http://localhost:${PORT}/es/car-preview`;
// Si cambia el auto, cambiá también el nombre (y el src en CarStage): el optimizador de imágenes cachea por URL.
const OUT = 'public/images/auto-3-negro.webp';

const server = spawn('npx', ['next', 'dev', '-p', String(PORT)], { shell: true, stdio: 'ignore' });
const stop = () => {
  if (process.platform === 'win32') execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' });
  else server.kill('SIGTERM');
};

try {
  const deadline = Date.now() + 180_000;
  for (;;) {
    try {
      if ((await fetch(URL)).ok) break;
    } catch {}
    if (Date.now() > deadline) throw new Error('El servidor de desarrollo no respondió');
    await new Promise((r) => setTimeout(r, 1000));
  }

  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL);
  await page.waitForSelector('html[data-car-ready="true"]', { timeout: 60_000 });
  await page.waitForTimeout(500);
  const png = await page.locator('[data-car-preview] canvas').screenshot({ omitBackground: true });
  await browser.close();
  if (errors.length) throw new Error(`Errores en la página: ${errors.join(' | ')}`);

  await sharp(png).webp({ quality: 86, alphaQuality: 90 }).toFile(OUT);
  const meta = await sharp(OUT).metadata();
  console.log(`${OUT}: ${meta.width}x${meta.height}, alfa: ${meta.hasAlpha}`);
} finally {
  stop();
}
