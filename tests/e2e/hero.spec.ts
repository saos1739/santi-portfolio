import { expect, test } from '@playwright/test';

const lightsOn = (page: import('@playwright/test').Page) => page.locator('[data-lights] [data-on="true"]');

test.describe('largada', () => {
  test('el nombre y los botones se ven enseguida, sin esperar al semáforo', async ({ page }) => {
    await page.goto('/es', { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 3000 });
    await expect(page.locator('#inicio').getByRole('link', { name: 'Descargar CV' })).toBeVisible();
    await expect(page.locator('#inicio').getByRole('link', { name: 'Ver proyectos' })).toHaveAttribute('href', '#proyectos');
  });

  test('en la primera visita se puede saltar y las luces quedan apagadas', async ({ page }) => {
    await page.goto('/es');
    const skip = page.getByRole('button', { name: 'Saltar largada' });
    await expect(skip).toBeVisible();
    await expect(lightsOn(page).first()).toBeVisible();
    await skip.click();
    await expect(page.locator('[data-lights]')).toHaveAttribute('data-state', 'off');
    await expect(lightsOn(page)).toHaveCount(0);
    await expect(skip).toBeHidden();
  });

  test('la secuencia termina sola en menos de 2 segundos', async ({ page }) => {
    await page.goto('/es');
    await expect(page.locator('[data-lights]')).toHaveAttribute('data-state', 'running');
    await expect(page.locator('[data-lights]')).toHaveAttribute('data-state', 'off', { timeout: 2000 });
  });

  test('al volver, el semáforo no se repite', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('button', { name: 'Saltar largada' }).click();
    await page.reload();
    await page.waitForTimeout(400);
    await expect(page.locator('[data-lights]')).toHaveAttribute('data-state', 'off');
    await expect(page.getByRole('button', { name: 'Saltar largada' })).toHaveCount(0);
  });

  test('con movimiento reducido no hay secuencia', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/es');
    await page.waitForTimeout(400);
    await expect(lightsOn(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Saltar largada' })).toHaveCount(0);
    await context.close();
  });
});
