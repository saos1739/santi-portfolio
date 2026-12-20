import { expect, test } from '@playwright/test';

test.describe('SEO', () => {
  test.skip(({ isMobile }) => isMobile, 'metadata: una sola corrida alcanza');

  for (const [locale, title, other] of [
    ['es', 'Santiago Rojas — Desarrollador Full Stack Jr.', 'en'],
    ['en', 'Santiago Rojas — Junior Full Stack Developer', 'es'],
  ] as const) {
    test(`/${locale}: título, idiomas alternativos, canonical y Open Graph`, async ({ page, request }) => {
      await page.goto(`/${locale}`);
      await expect(page).toHaveTitle(title);
      const head = page.locator('head');
      await expect(head.locator(`link[rel="canonical"]`)).toHaveAttribute('href', new RegExp(`/${locale}$`));
      await expect(head.locator(`link[rel="alternate"][hreflang="${other}"]`)).toHaveAttribute('href', new RegExp(`/${other}$`));
      await expect(head.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', /\/es$/);
      await expect(head.locator('meta[name="description"]')).toHaveAttribute('content', /.{60,}/);
      await expect(head.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

      const og = await head.locator('meta[property="og:image"]').first().getAttribute('content');
      expect(og).toBeTruthy();
      const image = await request.get(new URL(og!).pathname + new URL(og!).search);
      expect(image.status()).toBe(200);
      expect(image.headers()['content-type']).toContain('image/png');

      const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
      expect(ld['@type']).toBe('Person');
      expect(ld.name).toBe('Santiago Rojas');
      expect(ld.sameAs).toEqual(expect.arrayContaining([expect.stringContaining('linkedin.com'), expect.stringContaining('github.com/saos1739')]));
    });
  }

  test('sitemap, robots y manifest', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toMatch(/<loc>[^<]*\/es<\/loc>/);
    expect(sitemap).toMatch(/<loc>[^<]*\/en<\/loc>/);
    expect(sitemap).toMatch(/hreflang="x-default"/);
    // sin fecha de modificación inventada en cada build
    expect(sitemap).not.toContain('<lastmod>');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/Sitemap: \S+\/sitemap\.xml/);
    expect(robots).not.toMatch(/car-preview/);
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === '512x512')).toBe(true);
  });
});

test('las páginas salen con los headers de seguridad básicos', async ({ request }) => {
  const response = await request.get('/es');
  const headers = response.headers();
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['x-frame-options']).toBe('SAMEORIGIN');
  expect(headers['permissions-policy']).toContain('camera=()');
});
