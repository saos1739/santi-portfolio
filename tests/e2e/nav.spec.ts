import { expect, test } from '@playwright/test';

test.describe('navegación', () => {
  test('el primer Tab enfoca "Saltar al contenido"', async ({ page }) => {
    await page.goto('/es');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  });

  test('el botón CV de cada idioma apunta a su PDF y el PDF existe', async ({ page, request, isMobile }) => {
    test.skip(isMobile, 'en mobile el CV está dentro del menú');
    for (const [locale, file] of [['es', '/cv/cv-es.pdf'], ['en', '/cv/cv-en.pdf']] as const) {
      await page.goto(`/${locale}`);
      const cv = page.getByRole('banner').getByRole('link', { name: /CV/ });
      await expect(cv).toHaveAttribute('href', file);
      const response = await request.get(file);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/pdf');
    }
  });

  test('entrar con #proyectos deja la sección arriba sin esperar un scroll animado', async ({ page }) => {
    await page.goto('/es#proyectos');
    await page.waitForTimeout(150);
    const top = await page.locator('#proyectos').evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(top - 80)).toBeLessThan(48);
  });

  test('cambiar de idioma conserva la sección', async ({ page }) => {
    await page.goto('/es#proyectos');
    // el link conserva la sección una vez hidratado (antes navega a /en, que igual es válido)
    await page.waitForLoadState('networkidle');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en#proyectos$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('todas las anclas del menú existen en la página', async ({ page }) => {
    await page.goto('/es');
    for (const id of ['inicio', 'sobre-mi', 'stack', 'proyectos', 'github', 'certificados', 'formacion', 'contacto']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test('las secciones aparecen en el mismo orden que la barra superior', async ({ page }) => {
    await page.goto('/es');
    const ids = await page.locator('main > section[id]').evaluateAll((els) => els.map((el) => el.id));
    const navOrder = ['sobre-mi', 'proyectos', 'stack', 'formacion', 'contacto'];
    expect(ids.filter((id) => navOrder.includes(id))).toEqual(navOrder);
  });

  test('en mobile el menú abre con teclado y Esc lo cierra devolviendo el foco', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'solo mobile');
    await page.goto('/es');
    const button = page.getByRole('button', { name: 'Menú' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator(`#${await button.getAttribute('aria-controls')}`);
    await expect(menu.getByRole('link', { name: 'Proyectos' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu.getByRole('link', { name: 'Proyectos' })).toBeHidden();
    await expect(button).toBeFocused();
  });
});
