import { expect, test } from '@playwright/test';

test('content language menu keeps route, theme and the latest draft on return', async ({ page }) => {
  await page.goto('/');
  await page.locator('summary').filter({ hasText: 'Darstellung' }).click();
  await page.locator('#project-theme').selectOption('dark');
  await page.locator('#project-text').fill('Der letzte Tastendruck bleibt erhalten.');
  await page.locator('[data-creator-menu-trigger]').click();
  await page.locator('[data-creator-menu-panel] a[href="/kontakt/"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const locale of ['en', 'fr', 'es', 'nl', 'de']) {
    await page.locator('#lang-select').selectOption(locale);
    await expect(page).toHaveURL(new RegExp(`${locale === 'de' ? '' : `/${locale}`}/kontakt/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('#lang-select')).toHaveValue(locale);
    await expect(page.locator('[data-creator-menu-panel] a[href$="/hilfe/"]')).toHaveAttribute('href', `${locale === 'de' ? '' : `/${locale}`}/hilfe/`);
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

test.describe('content module unavailable', () => {
  test.use({ serviceWorkers: 'block' });

  test('language choice survives returning before the target content module loads', async ({ page }) => {
    await page.goto('/');
    await page.locator('#project-text').fill('Entwurf beim schnellen Zurückkehren');
    await expect(page.locator('#save-status')).toContainText('Im Browser gespeichert');
    await page.goto('/nl/kontakt/');
    await expect(page.locator('#lang-select')).toBeEnabled();
    await page.route('**/content-shell.js', route => route.abort());
    await page.locator('#lang-select').selectOption('de');
    await expect(page).toHaveURL(url => url.pathname === '/kontakt/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.locator('#lang-select')).toBeDisabled();
    await page.locator('.back-link').click();
    await expect(page.locator('#project-text')).toHaveValue('Entwurf beim schnellen Zurückkehren');
    await expect(page.locator('#lang-select')).toHaveValue('de');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    expect(await page.evaluate(() => localStorage.getItem('prompter_language'))).toBe('de');
  });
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

test('creator info and project menus toggle, close on Escape with focus return, and fit 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');

  const infoTrigger = page.locator('[data-creator-menu-trigger]');
  const infoPanel = page.locator('[data-creator-menu-panel]');
  await infoTrigger.click();
  await expect(infoTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(infoPanel).toBeVisible();
  await expect(infoPanel.locator('a')).toHaveText([
    'Hilfe', 'Beispiele', 'Über das Projekt', 'Für Lehrkräfte', 'Kontakt',
    'Unterstützen', 'AGB', 'Datenschutz', 'Impressum',
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.keyboard.press('Escape');
  await expect(infoTrigger).toHaveAttribute('aria-expanded', 'false');
  await expect(infoPanel).toBeHidden();
  await expect(infoTrigger).toBeFocused();

  const projectTrigger = page.locator('.project-menu [data-creator-action-trigger]');
  const projectPanel = page.locator('#creator-project-menu');
  await projectTrigger.click();
  await expect(projectTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(projectPanel).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.locator('#project-text').click();
  await expect(projectTrigger).toHaveAttribute('aria-expanded', 'false');
  await expect(projectPanel).toBeHidden();

  await page.goto('/hilfe/');
  await page.locator('[data-creator-menu-trigger]').click();
  await expect(page.locator('[data-creator-menu-panel]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-creator-menu-panel]')).toBeHidden();
  await expect(page.locator('[data-creator-menu-trigger]')).toBeFocused();
});

test('direct reading pages and in-app routes keep the same support and contact geometry', async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/unterstuetzung/', '/#/unterstuetzung', '/kontakt/', '/#/kontakt']) {
      await page.goto(route);
      const article = page.locator('article.markdown-page');
      await expect(article).toBeVisible();
      const card = await article.boundingBox();
      const header = await page.locator('.app-header').boundingBox();
      const back = await page.locator('.back-link').boundingBox();
      expect(card!.width).toBe(width === 320 ? 288 : 800);
      expect(header!.height).toBe(width === 320 ? 65 : 92);
      expect(back!.y - header!.height).toBe(width === 320 ? 24 : 40);
      expect(back!.height).toBe(44);
      expect(card!.y - (back!.y + back!.height)).toBe(20);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(article.locator('h1')).toHaveCSS('font-size', '32px');
      const lineHeight = await article.locator('h1').evaluate(element => parseFloat(getComputedStyle(element).lineHeight));
      expect(lineHeight).toBeCloseTo(38.4, 1);
      if (route.includes('unterstuetzung')) {
        await expect(article.locator('.support-page__action')).toHaveCSS('gap', '12px');
      } else {
        await expect(article.locator('h2').first()).toHaveCSS('font-size', '20px');
        await expect(article).toHaveCSS('padding-top', width === 320 ? '24px' : '52px');
      }
    }
  }
});
