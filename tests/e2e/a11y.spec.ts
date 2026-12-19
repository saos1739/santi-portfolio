import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const summarize = (violations: { id: string; nodes: { target: unknown }[] }[]) =>
  violations.map((v) => `${v.id}: ${v.nodes.map((n) => JSON.stringify(n.target)).slice(0, 4).join(' ')}`);

for (const locale of ['es', 'en']) {
  test(`/${locale}: sin violaciones de axe (WCAG 2.2 AA)`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
    await page.goto(`/${locale}`);
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(summarize(violations)).toEqual([]);
  });
}

test('con el visor de certificados abierto tampoco hay violaciones', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
  await page.goto('/es');
  await page.getByRole('button', { name: /^Ver todos \(\d+\)$/ }).click();
  await page.getByRole('button', { name: /Ver certificado: Business Intelligence/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).include('dialog').analyze();
  expect(summarize(violations)).toEqual([]);
});
