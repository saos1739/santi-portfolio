// Capturas de cada sección y de la página completa, ES y EN, a 1440 y 390 px.
// Uso: node scripts/shots.mjs <ronda>   (con el sitio corriendo en http://localhost:3100)
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const round = process.argv[2] ?? '1';
const base = process.env.BASE_URL ?? 'http://localhost:3100';
const sections = ['inicio', 'sobre-mi', 'stack', 'proyectos', 'github', 'certificados', 'formacion', 'contacto'];
const out = `.shots/${round}`;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
for (const width of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: width > 500 ? 900 : 844 }, deviceScaleFactor: 1 });
  await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
  for (const locale of ['es', 'en']) {
    await page.goto(`${base}/${locale}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${locale}-${width}-full.png`, fullPage: true });
    for (const id of sections) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      await section.screenshot({ path: `${out}/${locale}-${width}-${id}.png` });
    }
  }
  await page.close();
}
await browser.close();
console.log(`Capturas en ${out}`);
