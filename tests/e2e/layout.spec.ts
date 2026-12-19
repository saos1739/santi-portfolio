import { expect, test } from '@playwright/test';

for (const locale of ['es', 'en']) {
  test(`/${locale}: sin scroll horizontal ni errores de consola`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
    await page.goto(`/${locale}`);
    await page.waitForLoadState('networkidle');
    // recorrer la página para que carguen las imágenes y el 3D
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('hero: el auto y la pista no tapan los datos ni los links', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
  await page.goto('/es');
  await page.waitForLoadState('networkidle');
  const covered = await page.evaluate(() => {
    const hero = document.getElementById('inicio')!;
    const targets = [...hero.querySelectorAll('ul li, a')] as HTMLElement[];
    return targets
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.right - 3, r.top + r.height / 2);
        return !(hit && (el === hit || el.contains(hit)));
      })
      .map((el) => el.textContent?.trim());
  });
  expect(covered).toEqual([]);
});

for (const width of [320, 360]) {
  test(`a ${width} px el header entra entero, sin scroll horizontal`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
    for (const locale of ['es', 'en']) {
      await page.goto(`/${locale}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, locale).toBeLessThanOrEqual(0);
      const menu = page.getByRole('button', { name: /Menú|Menu/ });
      const box = (await menu.boundingBox())!;
      expect(box.x + box.width, locale).toBeLessThanOrEqual(width);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
}

for (const width of [1440, 768, 320]) {
  test(`a ${width} px el email de contacto no se corta a mitad de palabra`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/es');
    const email = page.locator('#contacto a[data-email]');
    const box = await email.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const lines = await email.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    });
    if (width >= 768) expect(lines).toBe(1);
    else expect(lines).toBeLessThanOrEqual(2);
    // solo puede partirse antes de la @ (hay un <wbr>), nunca a mitad de palabra
    expect(await email.evaluate((el) => getComputedStyle(el).overflowWrap)).not.toBe('anywhere');
  });
}
