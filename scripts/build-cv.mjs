import { chromium } from '@playwright/test';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { writeFile } from 'node:fs/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const langs = ['es', 'en'];

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const lang of langs) {
    const html = resolve(root, 'cv', `cv-${lang}.html`);
    const out = resolve(root, 'public', 'cv', `cv-${lang}.pdf`);
    const page = await browser.newPage();
    await page.goto(pathToFileURL(html).href, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'print' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    await writeFile(out, pdf);
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`Wrote ${out} (${pages} pages)`);
    await page.close();
  }
} finally {
  await browser.close();
}
