import { expect, test } from '@playwright/test';

test.describe('idiomas', () => {
  test('/ redirige a /es', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/es$/);
  });

  test('/es tiene html lang="es"', async ({ page }) => {
    await page.goto('/es');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('/en tiene html lang="en"', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('un idioma inexistente responde 404', async ({ page }) => {
    const response = await page.goto('/fr');
    expect(response?.status()).toBe(404);
  });

  test('un archivo inexistente en la raíz (con punto) responde 404, no 500', async ({ request }) => {
    for (const path of ['/llms.txt', '/favicon.ico', '/wp-login.php']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });
});
