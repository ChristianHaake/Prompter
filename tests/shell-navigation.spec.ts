import { expect, test } from '@playwright/test';

test('content language menu keeps route, theme and the latest draft on return', async ({ page }) => {
  await page.goto('/');
  await page.locator('summary').filter({ hasText: 'Darstellung' }).click();
  await page.locator('#project-theme').selectOption('dark');
  await page.locator('#project-text').fill('Der letzte Tastendruck bleibt erhalten.');
  await page.locator('.footer-nav a[href="/kontakt/"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const locale of ['en', 'fr', 'es', 'nl', 'de']) {
    await page.locator('#lang-select').selectOption(locale);
    await expect(page).toHaveURL(new RegExp(`${locale === 'de' ? '' : `/${locale}`}/kontakt/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('#lang-select')).toHaveValue(locale);
    await expect(page.locator('.footer-nav a[href$="/hilfe/"]')).toHaveAttribute('href', `${locale === 'de' ? '' : `/${locale}`}/hilfe/`);
  }
  await page.locator('.back-link').click();
  await expect(page.locator('#project-text')).toHaveValue('Der letzte Tastendruck bleibt erhalten.');
  await expect(page.locator('#lang-select')).toHaveValue('de');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('content language navigation works when local storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      get() { throw new DOMException('Blocked', 'SecurityError'); },
    });
  });
  await page.goto('/hilfe/');
  await page.locator('#lang-select').selectOption('fr');
  await expect(page).toHaveURL(/\/fr\/hilfe\/$/);
  await expect(page.locator('article h1')).toHaveText('Aide');
});


test('browser back restores the language menu to the document language', async ({ page }) => {
  await page.goto('/kontakt/');
  await page.locator('#lang-select').selectOption('fr');
  await expect(page).toHaveURL(/\/fr\/kontakt\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/(?<!fr)\/kontakt\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#lang-select')).toHaveValue('de');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('prompter_language'))).toBe('de');
});
