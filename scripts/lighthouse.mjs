// Lighthouse contra el build de producción: /es y /en, mobile (por defecto) y desktop.
// Uso: npm run build && npm run start  (en otra terminal), después: node scripts/lighthouse.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const base = process.env.BASE_URL ?? 'http://localhost:3100';
const runs = Number(process.env.RUNS ?? 3);
// Las 4 categorías clásicas son el objetivo (≥ 90); las demás (p. ej. agentic-browsing) se informan.
const GATED = ['performance', 'accessibility', 'best-practices', 'seo'];
mkdirSync('.lighthouse', { recursive: true });

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
let failed = false;
try {
  for (const locale of ['es', 'en']) {
    for (const form of ['mobile', 'desktop']) {
      const scores = [];
      for (let i = 0; i < runs; i++) {
        const result = await lighthouse(
          `${base}/${locale}`,
          { port: chrome.port, output: 'json', logLevel: 'error' },
          form === 'desktop' ? desktopConfig : undefined,
        );
        const { categories, audits } = result.lhr;
        scores.push(Object.fromEntries(Object.entries(categories).map(([k, c]) => [k, Math.round(c.score * 100)])));
        writeFileSync(`.lighthouse/${locale}-${form}-${i + 1}.json`, result.report);
        if (i === runs - 1) {
          const m = (id) => audits[id]?.displayValue ?? '-';
          console.log(`  LCP ${m('largest-contentful-paint')}  TBT ${m('total-blocking-time')}  CLS ${m('cumulative-layout-shift')}  FCP ${m('first-contentful-paint')}`);
        }
      }
      // mediana por categoría
      const median = Object.fromEntries(
        Object.keys(scores[0]).map((k) => {
          const v = scores.map((s) => s[k]).sort((a, b) => a - b);
          return [k, v[Math.floor(v.length / 2)]];
        }),
      );
      const low = Object.entries(median).filter(([k, v]) => GATED.includes(k) && v < 90);
      if (low.length) failed = true;
      console.log(`/${locale} ${form.padEnd(7)} ${Object.entries(median).map(([k, v]) => `${k} ${v}`).join('  ')}${low.length ? '  <-- < 90' : ''}`);
    }
  }
} finally {
  chrome.kill();
}
process.exit(failed ? 1 : 0);
