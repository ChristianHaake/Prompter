import { test, expect } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('static routes retain the shared localized shell without JavaScript', async ({ page }) => {
  for (const locale of ['de', 'en', 'fr', 'es', 'nl']) {
    const prefix = locale === 'de' ? '' : `/${locale}`;
    for (const route of ['hilfe', 'kontakt', 'unterstuetzung']) {
      await page.goto(`${prefix}/${route}/`);
      await expect(page.locator('.app-header .brand')).toHaveAttribute('href', '/');
      await expect(page.locator('#lang-select')).toHaveValue(locale);
      await expect(page.locator('#lang-select option')).toHaveText(['🇩🇪', '🇬🇧', '🇫🇷', '🇪🇸', '🇳🇱']);
      await expect(page.locator('#lang-select option').nth(0)).toHaveAttribute('aria-label', 'Deutsch');
      for (const target of ['hilfe', 'beispiele', 'ueber', 'fuer-lehrkraefte', 'kontakt', 'unterstuetzung', 'agb', 'datenschutz', 'impressum']) {
        await expect(page.locator(`[data-creator-menu-panel] a[href="${prefix}/${target}/"]`)).toHaveCount(1);
      }
      for (const target of ['hilfe', 'beispiele', 'ueber', 'fuer-lehrkraefte', 'kontakt', 'agb', 'datenschutz', 'impressum']) {
        await expect(page.locator(`.footer-noscript a[href="${prefix}/${target}/"]`)).toBeVisible();
      }
      await expect(page.locator('.footer-nav .support-link')).toHaveAttribute('href', `${prefix}/unterstuetzung/`);
      await expect(page.locator('.footer-nav a')).toHaveCount(2);
      await expect(page.locator('.more-apps-link')).toHaveAttribute('target', '_blank');
      await expect(page.locator('.support-link svg')).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator('.github-link')).toHaveAttribute('aria-label', /Prompter.*GitHub/);
      await expect(page.locator('.footer-attribution')).toHaveAttribute('href', 'https://haak3.de/');
      await expect(page.locator('.seo-languages a')).toHaveCount(5);
      if (route === 'unterstuetzung') {
        const supportCta = page.locator('article .support-cta');
        await expect(supportCta).toHaveAttribute('rel', 'noopener noreferrer');
        await expect(supportCta.locator('svg')).toHaveCount(2);
        for (const icon of await supportCta.locator('svg').all()) {
          await expect(icon).toHaveAttribute('aria-hidden', 'true');
        }
        await expect(page.locator('article .support-page__hero')).toHaveCount(1);
        await expect(page.locator('article .support-page__links a')).toHaveCount(2);
        await expect(page.locator('article .support-page__contact a[href="mailto:apps@haak3.de"]')).toHaveCount(1);
      }
      if (route === 'kontakt') {
        await expect(page.locator('article.contact-page a[href="mailto:apps@haak3.de"]')).toHaveCount(1);
        await expect(page.locator('article.contact-page .contact-page__links a')).toHaveCount(2);
        await expect(page.locator('article.contact-page .contact-page__profiles a')).toHaveCount(3);
      }
    }
  }
});

test('public content is complete HTML without JavaScript', async ({ page }) => {
  for (const [path, lang, heading] of [
    ['/hilfe/', 'de', 'Hilfe'],
    ['/en/hilfe/', 'en', 'Help'],
    ['/fr/hilfe/', 'fr', 'Aide'],
    ['/es/hilfe/', 'es', 'Ayuda'],
    ['/nl/hilfe/', 'nl', 'Hulp'],
    ['/beispiele/', 'de', '90-Sekunden-Beispiel: Photosynthese erklären'],
    ['/fuer-lehrkraefte/', 'de', 'Teleprompter für den Unterricht: Anleitung für Lehrkräfte'],
    ['/online-teleprompter/', 'de', 'Online-Teleprompter für kurze Präsentationen'],
    ['/referat-ueben/', 'de', 'Referat üben mit einem Teleprompter'],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('article h1')).toHaveText(heading);
    await expect(page.locator('article')).not.toBeEmpty();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://prompter.haak3.de${path}`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
  }

  for (const locale of ['de', 'en', 'fr', 'es', 'nl']) {
    for (const route of ['beispiele', 'online-teleprompter', 'referat-ueben', 'fuer-lehrkraefte']) {
      const path = `${locale === 'de' ? '' : `/${locale}`}/${route}/`;
      const response = await page.goto(path);
      expect([200, 304]).toContain(response?.status());
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('article h1')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://prompter.haak3.de${path}`);
    }
  }

  const robots = await page.goto('/robots.txt');
  expect(robots!.status()).toBe(200);
  expect(await robots!.text()).toContain('Sitemap: https://prompter.haak3.de/sitemap.xml');
  const sitemap = await page.goto('/sitemap.xml');
  expect(sitemap!.status()).toBe(200);
  const xml = await sitemap!.text();
  expect(xml).toContain('https://prompter.haak3.de/hilfe/');
  expect(xml).toContain('https://prompter.haak3.de/en/hilfe/');
  expect(xml).not.toContain('https://prompter.haak3.de/agb/');
});

test('localized pages link to all reciprocal language versions', async ({ page }) => {
  await page.goto('/fr/hilfe/');
  await expect(page.locator('.seo-related a[href="/fr/referat-ueben/"]')).toBeVisible();
  for (const [lang, path] of [
    ['de', '/hilfe/'], ['en', '/en/hilfe/'], ['fr', '/fr/hilfe/'],
    ['es', '/es/hilfe/'], ['nl', '/nl/hilfe/'],
  ] as const) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`))
      .toHaveAttribute('href', `https://prompter.haak3.de${path}`);
  }
});

test('operator-approved terms remain accessible and retain their noindex policy', async ({ page }) => {
  const response = await page.goto('/agb/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('article')).toContainText('Vom Betreiber am 10. Dezember 2026 freigegeben');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
});

test('contact pages are published per language and legal translations stay linked to the German original', async ({ page }) => {
  for (const [path, lang, heading] of [
    ['/kontakt/', 'de', 'Kontakt'],
    ['/en/kontakt/', 'en', 'Contact'],
    ['/fr/kontakt/', 'fr', 'Contact'],
    ['/es/kontakt/', 'es', 'Contacto'],
    ['/nl/kontakt/', 'nl', 'Contact'],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('article h1')).toHaveText(heading);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://prompter.haak3.de${path}`);
    await expect(page.locator('article')).toContainText('apps@haak3.de');
    await expect(page.locator('article a[href^="https://haak3.atlassian.net/"]').first()).toHaveAttribute('rel', /noopener/);
  }

  for (const [lang, path] of [
    ['de', '/kontakt/'], ['en', '/en/kontakt/'], ['fr', '/fr/kontakt/'],
    ['es', '/es/kontakt/'], ['nl', '/nl/kontakt/'],
  ] as const) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`))
      .toHaveAttribute('href', `https://prompter.haak3.de${path}`);
  }

  const sitemapResponse = await page.goto('/sitemap.xml');
  expect(sitemapResponse?.status()).toBe(200);
  const sitemap = await sitemapResponse!.text();
  expect(sitemap).toContain('https://prompter.haak3.de/kontakt/');
  expect(sitemap).toContain('https://prompter.haak3.de/nl/kontakt/');

  await page.goto('/fr/agb/');
  const notice = page.locator('article blockquote').first();
  await expect(notice).toContainText('IA');
  await expect(notice.locator('a')).toHaveAttribute('href', '/agb/');
});
