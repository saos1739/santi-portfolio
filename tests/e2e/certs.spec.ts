import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('santi:lights-seen', '1'));
  await page.goto('/es#certificados');
});

const showAll = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /^Ver todos \(\d+\)$/ }).click();

test('por defecto se ven 6 certificados y "Ver todos" despliega el resto', async ({ page }) => {
  const list = page.getByRole('list', { name: 'Certificados' });
  await expect(list.getByRole('heading', { level: 3 })).toHaveCount(6);
  const button = page.getByRole('button', { name: /^Ver todos \(14\)$/ });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(list.getByRole('heading', { level: 3 })).toHaveCount(14);
  await expect(page.getByRole('button', { name: 'Ver menos' })).toBeFocused();
});

test('el visor abre con Enter, Esc lo cierra y el foco vuelve al botón', async ({ page }) => {
  await showAll(page);
  const trigger = page.getByRole('button', { name: 'Ver certificado: Business Intelligence' });
  await trigger.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Business Intelligence' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeFocused();
  const image = dialog.getByRole('img');
  await expect(image).toHaveAttribute('alt', /documento está tapado/);
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
  await expect(dialog.getByText('80 h')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('el botón Cerrar también cierra y devuelve el foco', async ({ page }) => {
  await showAll(page);
  const trigger = page.getByRole('button', { name: 'Ver certificado: Desarrollo Web', exact: true });
  await trigger.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('el filtro Cloud deja las insignias de Google Cloud con sus 6 links', async ({ page }) => {
  await page.getByRole('button', { name: 'Cloud', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Cloud', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Google Cloud: 6 insignias de habilidad' }) });
  const links = card.getByRole('link');
  await expect(links).toHaveCount(6);
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
    expect(href).toMatch(/^https:\/\/www\.credly\.com\/badges\//);
  }
  await expect(page.getByRole('heading', { name: 'Business Intelligence' })).toHaveCount(0);
});

test('las imágenes publicadas responden y son WebP', async ({ request }) => {
  for (const id of ['bi', 'data-analytics', 'fullstack-js', 'fullstack-python', 'salesforce', 'coderhouse-web']) {
    const response = await request.get(`/certificados/${id}.webp`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/webp');
  }
});
