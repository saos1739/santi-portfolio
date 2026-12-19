import { expect, test } from '@playwright/test';

test.describe('secciones', () => {
  test('el chip P1 de React Native lleva a la card del proyecto', async ({ page }) => {
    await page.goto('/es');
    const row = page.locator('#stack').getByRole('listitem').filter({ hasText: 'React Native' }).first();
    const chip = row.getByRole('link', { name: /P1/ });
    await expect(chip).toHaveAttribute('href', '#p1');
    await chip.click();
    await expect(page).toHaveURL(/#p1$/);
    await expect(page.locator('#p1')).toBeInViewport();
  });

  test('la parrilla tiene 5 proyectos y 2 filas de "Más vueltas"', async ({ page }) => {
    await page.goto('/es');
    for (const n of [1, 2, 3, 4, 5, 6, 7]) await expect(page.locator(`#p${n}`)).toHaveCount(1);
    await expect(page.locator('#p8')).toHaveCount(0);
  });

  test('copiar el email avisa "Copiado"', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'permisos de portapapeles solo en Chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/es');
    await page.getByRole('button', { name: 'Copiar email' }).click();
    await expect(page.locator('#contacto').getByRole('status')).toHaveText('Copiado');
  });

  test('en inglés el aviso dice "Copied"', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/en');
    await page.getByRole('button', { name: 'Copy email' }).click();
    await expect(page.locator('#contacto').getByRole('status')).toHaveText('Copied');
  });

  test('el egreso aparece destacado en Formación', async ({ page }) => {
    await page.goto('/es');
    await expect(page.locator('#formacion [data-highlight="true"]')).toContainText('Técnico Superior en Desarrollo de Software');
  });
});

test('en desktop los botones de las cards que comparten fila quedan alineados', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en mobile las cards van una debajo de otra');
  await page.goto('/es');
  const bottom = async (id: string) => {
    const box = await page.locator(`#${id}`).getByRole('link', { name: /^Repositorio/ }).boundingBox();
    return Math.round(box!.y + box!.height);
  };
  expect(await bottom('p2')).toBe(await bottom('p3'));
  expect(await bottom('p4')).toBe(await bottom('p5'));
});
