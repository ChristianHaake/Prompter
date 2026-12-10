import { reloadEditor } from './reloadEditor';
import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';

async function openAllSettingsGroups(page: Page) {
  const groups = page.locator('details.settings-disclosure');
  const count = await groups.count();
  for (let index = 0; index < count; index++) {
    const group = groups.nth(index);
    if (!(await group.evaluate(element => element.hasAttribute('open')))) {
      await group.locator('summary').click();
    }
  }
}

async function chooseSegment(page: Page, name: string, value: string) {
  await page.locator(`.segmented-control label:has(input[name="${name}"][value="${value}"]) span`).click();
}

function installDialogCollector(page: Page): string[] {
  const messages: string[] = [];
  page.on('dialog', async dialog => {
    messages.push(dialog.message());
    await dialog.accept();
  });
  return messages;
}

test('click path: shell, editor and every settings control', async ({ page }) => {
  await page.goto('/');

  // Skip link is the first focusable element in the document and can be
  // activated with the keyboard.
  const firstFocusable = await page.evaluate(() => {
    const selector = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const elements = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
    const reachable = elements.filter(element => element.getClientRects().length > 0 || element.classList.contains('skip-link'));
    return reachable[0]?.className ?? '';
  });
  expect(firstFocusable).toContain('skip-link');

  await page.locator('.skip-link').focus();
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#app$/);

  // Brand link returns to the app.
  await page.locator('.brand').click();
  await expect(page.locator('#app')).toBeVisible();

  // Write a script with two markdown sections.
  await page.locator('#project-title').fill('Klick-Test Referat');
  await page.locator('#project-text').fill('# Erster Abschnitt\n\nHallo Welt.\n\n---\n\n## Zweiter Abschnitt\n\nZweiter Teil.');
  await expect(page.locator('#word-count')).not.toHaveText('0');
  await expect(page.locator('#text-panel-title')).toHaveText('Klick-Test Referat');

  // Timer presets.
  await page.locator('[data-timer-preset="60"]').click();
  await expect(page.locator('#project-duration')).toHaveValue('1');
  await page.locator('[data-timer-preset="120"]').click();
  await expect(page.locator('#project-duration')).toHaveValue('2');
  await page.locator('#project-duration').fill('1.5');
  await page.locator('#project-duration').press('Tab');

  // Collapsed groups open by click.
  const groups = page.locator('details.settings-disclosure');
  await expect(groups).toHaveCount(3);
  await groups.nth(0).locator('summary').click();
  await groups.nth(1).locator('summary').click();
  await groups.nth(2).locator('summary').click();
  await expect(page.locator('#project-fontsize')).toBeVisible();

  // Appearance controls.
  await page.locator('#project-fontsize').fill('64');
  await page.locator('#project-fontsize').press('Tab');
  await page.locator('#project-lineheight').fill('1.7');
  await page.locator('#project-lineheight').press('Tab');
  await page.locator('#project-fontfamily').selectOption('serif');
  await page.locator('#project-theme').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#project-textcolor').selectOption('light');
  await page.locator('#project-theme').selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  // Focus line, position, mirror mode and countdown.
  await chooseSegment(page, 'focusLine', 'true');
  await page.locator('#project-focus-position').fill('65');
  await chooseSegment(page, 'mirror', 'true');
  await chooseSegment(page, 'countdown', 'false');

  // Settings survive a reload.
  await reloadEditor(page);
  await expect(page.locator('#project-title')).toHaveValue('Klick-Test Referat');
  await expect(page.locator('#project-duration')).toHaveValue('1.5');
  await expect(page.locator('#project-fontsize')).toHaveValue('64');
  await expect(page.locator('#project-fontfamily')).toHaveValue('serif');
  await expect(page.locator('#project-focus-position')).toHaveValue('65');
});

test('click path: preview and presentation runtime', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('# Abschnitt\n\nVorschau und Praesentation.\n\n---\n\n## Zweiter Abschnitt\n\nWeiterer Text.');
  await openAllSettingsGroups(page);
  await chooseSegment(page, 'countdown', 'false');

  // Preview.
  await page.locator('#btn-preview').click();
  await expect(page.locator('#prompter-text h1')).toHaveText('Abschnitt');
  await page.locator('#preview-fontsize').fill('80');
  await page.locator('#preview-fontsize').press('Tab');
  await expect(page.locator('#prompter-text')).toHaveCSS('font-size', '80px');
  await page.locator('#preview-lineheight').fill('1.9');
  await page.locator('#preview-lineheight').press('Tab');
  await expect
    .poll(async () => page.locator('#prompter-text').evaluate(el => parseFloat(getComputedStyle(el).lineHeight)))
    .toBeGreaterThan(100);
  await page.locator('#preview-focus-position').fill('40');
  await expect(page.locator('#preview-focus-position')).toHaveAttribute('aria-valuetext', '40%');
  await page.locator('#preview-mirror').selectOption('true');
  await expect
    .poll(async () => page.locator('#prompter-text').evaluate(el => (el as HTMLElement).style.transform))
    .toContain('scaleX(-1)');
  await page.locator('#btn-playpause').click();
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
  await page.locator('#btn-reset').click();
  await expect(page.locator('#btn-playpause')).toHaveText('Start');
  await page.locator('#btn-exit').click();
  await expect(page.locator('#project-text')).toBeVisible();

  // Presentation.
  await page.locator('#btn-present').click();
  await expect(page.locator('#prompter-text')).toContainText('Praesentation');
  await expect(page.locator('#btn-playpause')).toHaveText('Start');
  await page.locator('#btn-playpause').click();
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
  // The elapsed time is shown in full seconds, so the first visible tick
  // arrives after one second of running time.
  await expect(page.locator('#time-elapsed')).not.toHaveText('0:00');
  await page.locator('#btn-faster').click();
  await page.locator('#btn-slower').click();
  await page.locator('#btn-section-next').click();
  await page.locator('#btn-section-prev').click();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('KeyR');
  await expect(page.locator('#time-elapsed')).toHaveText('0:00');
  await page.keyboard.press('Escape');
  await expect(page.locator('#project-text')).toBeVisible();

  // The cancelled run is recorded in the local pitch history.
  await expect(page.locator('.pitch-history')).toContainText('Abgebrochen');
});

test('click path: import, export, reset, undo, history and example', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('Entwurf vor dem Import');

  // Export a project file.
  const projectDownload = page.waitForEvent('download');
  await page.locator('#btn-export').click();
  const projectPath = await (await projectDownload).path();
  const exported = JSON.parse(await readFile(projectPath!, 'utf8'));
  expect(exported.text).toContain('Entwurf vor dem Import');

  // Every dialog is accepted, and the messages are checked afterwards. The
  // import shows a confirmation and, on failure, an additional alert, so the
  // dialogs are collected in one place instead of one handler per action.
  const dialogs = installDialogCollector(page);

  // Import a plain text script after confirmation.
  await page.locator('.project-menu [data-creator-action-trigger]').click();
  await page.locator('#btn-import').click();
  await page.locator('#file-import').setInputFiles({
    name: 'skript.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Importierter Text aus einer Datei'),
  });
  await expect.poll(() => dialogs.join(' ')).toContain('ersetzt den aktuellen');
  await expect(page.locator('#project-text')).toHaveValue('Importierter Text aus einer Datei');

  // A broken project file is rejected and keeps the current draft.
  await page.locator('.project-menu [data-creator-action-trigger]').click();
  await page.locator('#btn-import').click();
  await page.locator('#file-import').setInputFiles({
    name: 'kaputt.prompter',
    mimeType: 'application/json',
    buffer: Buffer.from('{kaputt'),
  });
  await expect.poll(() => dialogs.join(' ')).toContain('kein gültiges JSON');
  await expect(page.locator('#project-text')).toHaveValue('Importierter Text aus einer Datei');

  // Reset with confirmation and undo.
  await page.locator('.project-menu [data-creator-action-trigger]').click();
  await page.locator('#btn-reset-project').click();
  await expect.poll(() => dialogs.join(' ')).toContain('Lokale Daten zurücksetzen');
  await expect(page.locator('#undo-banner #btn-undo-last-action')).toBeVisible();
  await expect(page.locator('#project-title')).toHaveValue('Beispiel-Pitch');
  await page.locator('#undo-banner #btn-undo-last-action').click();
  await expect(page.locator('#project-text')).toHaveValue('Importierter Text aus einer Datei');

  // Pitch history export and clearing with undo.
  await openAllSettingsGroups(page);
  await chooseSegment(page, 'countdown', 'false');
  await page.locator('#btn-present').click();
  await page.locator('#btn-playpause').click();
  await expect(page.locator('#time-elapsed')).not.toHaveText('0:00');
  await page.keyboard.press('Escape');
  await expect(page.locator('.pitch-history')).toContainText('Abgebrochen');

  const csvDownload = page.waitForEvent('download');
  await page.locator('#btn-export-pitch-history').click();
  const csv = await readFile((await (await csvDownload).path())!, 'utf8');
  expect(csv).toContain('wordsPerMinute');

  await page.locator('#btn-clear-pitch-history').click();
  await expect.poll(() => dialogs.join(' ')).toContain('Pitch-Verlauf in diesem Browser löschen?');
  await expect(page.locator('.pitch-history')).toContainText('Noch keine Durchläufe gespeichert.');
  await page.locator('#undo-banner #btn-undo-last-action').click();
  await expect(page.locator('.pitch-history')).toContainText('Abgebrochen');

  // Example project requires confirmation.
  await page.goto('/#/beispiele');
  await page.locator('#load-example').click();
  await expect.poll(() => dialogs.join(' ')).toContain('ersetzt den aktuellen Entwurf');
  await expect(page.locator('#project-text')).toContainText('Photosynthese');
});

test('click path: content pages, shell links and language switch', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('Entwurf bleibt erhalten');
  await expect(page.locator('#save-status')).toContainText('Im Browser gespeichert');

  const infoPages = [
    ['hilfe', 'Hilfe'],
    ['beispiele', '90-Sekunden-Beispiel'],
    ['ueber', 'Über Prompter'],
  ];

  for (const [route, heading] of infoPages) {
    await page.goto('/');
    await page.locator('[data-creator-menu-trigger]').click();
    await page.locator(`[data-creator-menu-panel] a[href="/${route}/"]`).click();
    await expect(page.locator('h1').first()).toContainText(heading);
    await page.locator('.app-header .brand').click();
    await expect(page.locator('#project-text')).toHaveValue('Entwurf bleibt erhalten');
  }

  const menuPages = [
    ['agb', 'Nutzungsbedingungen'],
    ['impressum', 'Impressum'],
    ['datenschutz', 'Datenschutzerklärung'],
    ['kontakt', 'Kontakt'],
    ['unterstuetzung', 'Unterstützen'],
  ];

  for (const [route, heading] of menuPages) {
    await page.goto('/');
    await page.locator('[data-creator-menu-trigger]').click();
    await page.locator(`[data-creator-menu-panel] a[href="/${route}/"]`).click();
    await expect(page.locator('h1').first()).toContainText(heading);
    await page.locator('.app-header .brand').click();
    await expect(page.locator('#project-text')).toHaveValue('Entwurf bleibt erhalten');
  }

  // The in-app route renders the same page with a back link that keeps the draft.
  await page.goto('/#/kontakt');
  await expect(page.locator('.markdown-body h1')).toHaveText('Kontakt');
  await page.locator('.back-link').click();
  await expect(page.locator('#project-text')).toHaveValue('Entwurf bleibt erhalten');

  // "Weitere Apps" points to the public directory and opens safely.
  const moreApps = page.locator('.more-apps-link');
  await expect(moreApps).toHaveAttribute('href', 'https://haak3.de/apps-fur-die-schule/');
  await expect(moreApps).toHaveAttribute('target', '_blank');
  await expect(moreApps).toHaveAttribute('rel', /noopener/);
  await page.route('https://haak3.de/**', route => route.abort());
  const popupPromise = page.waitForEvent('popup');
  await moreApps.click();
  const popup = await popupPromise;
  expect(popup.url()).toContain('haak3.de');
  await popup.close();
  await page.unroute('https://haak3.de/**');

  // Repository tooltip on hover and keyboard focus.
  const tooltip = page.locator('.github-link__tooltip');
  await page.locator('.github-link').hover();
  await expect(tooltip).toBeVisible();
  await page.locator('.github-link').focus();
  await expect(tooltip).toBeVisible();

  // Language switch keeps the draft and localizes the shell.
  for (const [language, contactLabel] of [
    ['de', 'Kontakt'],
    ['en', 'Contact'],
    ['fr', 'Contact'],
    ['es', 'Contacto'],
    ['nl', 'Contact'],
  ] as const) {
    await page.locator('#lang-select').selectOption(language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('[data-creator-menu-panel] a[href*="/kontakt/"]')).toHaveText(contactLabel);
    await expect(page.locator('#project-text')).toHaveValue('Entwurf bleibt erhalten');
  }
});

test('click path: presentation fullscreen control', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('# Vollbild\n\nEin kurzer Text fuer den Vollbildmodus.');
  await openAllSettingsGroups(page);
  await chooseSegment(page, 'countdown', 'false');

  await page.locator('#btn-present').click();
  await expect(page.locator('#prompter-text')).toBeVisible();

  const fullscreenButton = page.locator('#btn-fullscreen');
  await expect(fullscreenButton).toBeVisible();
  await fullscreenButton.click();

  // Either the browser enters the fullscreen mode or it refuses the request;
  // in both cases the presentation stays usable and the button reports the state.
  await expect(fullscreenButton).toHaveText(/Vollbild/);
  await expect(page.locator('#prompter-text')).toBeVisible();
  await expect(page.locator('#btn-playpause')).toBeVisible();
});

test('click path: mobile layout at 320 CSS pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');

  await expect(page.locator('#project-text')).toBeVisible();
  await expect(page.locator('#btn-present')).toBeVisible();
  await expect(page.locator('#btn-preview')).toBeVisible();

  const groups = page.locator('details.settings-disclosure');
  await groups.nth(0).locator('summary').click();
  await expect(page.locator('#project-fontsize')).toBeVisible();

  for (const label of ['Unterstützen', 'Weitere Apps']) {
    await expect(page.locator('.footer-nav').getByText(label, { exact: true })).toBeVisible();
  }
  await page.locator('[data-creator-menu-trigger]').click();
  for (const label of ['Kontakt', 'AGB', 'Datenschutz', 'Impressum']) {
    await expect(page.locator('[data-creator-menu-panel]').getByText(label, { exact: true })).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);

  await page.locator('#btn-preview').click();
  await expect(page.locator('#prompter-text')).toBeVisible();
  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);
  await page.locator('#btn-exit').click();
  await expect(page.locator('#project-text')).toBeVisible();
});
