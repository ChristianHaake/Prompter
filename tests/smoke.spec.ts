import { reloadEditor } from './reloadEditor';
import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';

async function openSettingsGroups(page: Page) {
  const groups = page.locator('details.settings-disclosure');
  const count = await groups.count();
  for (let index = 0; index < count; index++) {
    const group = groups.nth(index);
    if (!(await group.evaluate(element => element.hasAttribute('open')))) {
      await group.locator('summary').click();
    }
  }
}

async function disableCountdown(page: Page) {
  await openSettingsGroups(page);
  await page
    .locator('.field')
    .filter({ hasText: '3-Sekunden Countdown' })
    .locator('label')
    .filter({ hasText: 'Aus' })
    .click();
}

test('has title, brand logo, and GitHub footer button', async ({ page }) => {
  const response = await page.goto('/');
  const csp = response?.headers()['content-security-policy'] ?? '';
  expect(csp).toContain("style-src 'self'");
  expect(csp).toContain('https://static.cloudflareinsights.com');
  expect(csp).toContain('https://cloudflareinsights.com');

  await expect(page).toHaveTitle(/Prompter/);
  await expect(page.locator('.brand__logo')).toBeVisible();
  await expect(page.locator('.brand__logo')).toHaveAttribute('alt', 'Prompter Logo');
  await expect(page.locator('.brand')).not.toContainText('Werkstatt');
  const viewport = page.viewportSize();
  await expect(page.locator('.brand__logo')).toHaveCSS(
    'width',
    viewport && viewport.width >= 640 ? '184px' : '120px',
  );
  await expect(page.locator('.privacy-badge')).toContainText('Lokale Verarbeitung im Browser');
  await expect(page.locator('.education-notice')).toHaveCount(0);
  await expect(page.locator('#lang-select')).toHaveValue('de');
  await expect(page.locator('#lang-select option')).toHaveText(['Deutsch', 'English', 'Français', 'Español', 'Nederlands']);
  const privacyBox = await page.locator('.privacy-badge').boundingBox();
  const languageBox = await page.locator('.language-toggle').boundingBox();
  const teacherBox = await page.locator('.header-button').boundingBox();
  expect(privacyBox).toBeTruthy();
  expect(languageBox).toBeTruthy();
  expect(teacherBox).toBeTruthy();
  expect(privacyBox!.y).toBeLessThan(languageBox!.y);
  expect(privacyBox!.y).toBeLessThan(teacherBox!.y);

  const githubLink = page.locator('.github-link');
  await expect(githubLink).toBeVisible();
  await expect(githubLink).toHaveAttribute('href', 'https://github.com/ChristianHaake/Prompter');
  await expect(githubLink).toHaveAttribute('aria-label', 'Prompter auf GitHub');

  const supportLink = page.locator('.support-link');
  await expect(supportLink).toBeVisible();
  await expect(supportLink).toHaveAttribute('href', '/unterstuetzung/');
  await expect(supportLink).toContainText('Unterstützen');

  await expect(page.locator('.footer-local')).toContainText('Dein Skript bleibt in diesem Browser');
  await expect(page.locator('.footer-nav')).toContainText('Über das Projekt');
  await expect(page.locator('.app-footer')).toHaveCSS('position', 'static');
  const footerLinks = page.locator('.footer-nav a');
  await expect(footerLinks.nth(0)).toHaveText('Hilfe');
  await expect(footerLinks.nth(1)).toHaveText('Beispiele');
  await expect(footerLinks.nth(2)).toHaveText('Über das Projekt');
  await expect(footerLinks.nth(3)).toHaveText('Weitere Apps');
  await expect(footerLinks.nth(4)).toHaveText('AGB');
  await expect(footerLinks.nth(5)).toHaveText('Impressum');
  await expect(footerLinks.nth(6)).toHaveText('Datenschutz');
  await expect(footerLinks.nth(7)).toHaveText('Kontakt');
});

test('editor workflow actions are floating pills below the text editor', async ({ page }) => {
  await page.goto('/');

  const textBox = await page.locator('#project-text').boundingBox();
  const previewBox = await page.locator('#btn-preview').boundingBox();
  const presentBox = await page.locator('#btn-present').boundingBox();
  const resetBox = await page.locator('#btn-reset-project').boundingBox();
  const importBox = await page.locator('#btn-import').boundingBox();
  const exportBox = await page.locator('#btn-export').boundingBox();
  expect(textBox).toBeTruthy();
  expect(previewBox).toBeTruthy();
  expect(presentBox).toBeTruthy();
  expect(resetBox).toBeTruthy();
  expect(importBox).toBeTruthy();
  expect(exportBox).toBeTruthy();
  expect(previewBox!.y).toBeGreaterThan(textBox!.y + textBox!.height);
  expect(importBox!.y).toBeGreaterThan(textBox!.y + textBox!.height);
  const viewport = page.viewportSize();
  if (viewport && viewport.width >= 640) {
    expect(Math.abs(previewBox!.y - presentBox!.y)).toBeLessThan(4);
    expect(Math.abs(presentBox!.y - resetBox!.y)).toBeLessThan(4);
    expect(Math.abs(importBox!.y - exportBox!.y)).toBeLessThan(4);
    expect(importBox!.y).toBeGreaterThan(previewBox!.y);
  } else {
    expect(Math.abs(previewBox!.y - presentBox!.y)).toBeLessThan(4);
    expect(Math.abs(presentBox!.y - resetBox!.y)).toBeLessThan(4);
    expect(Math.abs(importBox!.y - exportBox!.y)).toBeLessThan(4);
    expect(importBox!.y).toBeGreaterThan(previewBox!.y);
    await expect
      .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
      .toBe(true);
  }

  page.on('dialog', dialog => dialog.accept());
  await page.locator('#project-text').fill('Undo Floating Pill');
  await page.locator('#btn-reset-project').click();
  await expect(page.locator('.editor-floating-actions #btn-undo-last-action')).toBeVisible();
});

test('text panel heading reflects the project title with fallback', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('#text-panel-title')).toHaveText('Beispiel-Pitch');
  await page.locator('#project-title').fill('Neue Probe');
  await expect(page.locator('#text-panel-title')).toHaveText('Neue Probe');
  await page.locator('#project-title').fill('   ');
  await expect(page.locator('#text-panel-title')).toHaveText('Text');
});

test('reports when a draft cannot be saved in browser storage', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'prompter_project_v1') throw new Error('storage blocked');
      return original.call(this, key, value);
    };
  });
  await page.goto('/');
  await page.locator('#project-text').fill('Keep an export of this text');
  await expect(page.locator('#save-status')).toContainText('Speichern im Browser fehlgeschlagen');
  await expect(page.locator('#project-text')).toHaveValue('Keep an export of this text');
});

test('pending editor text is saved on immediate navigation', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-title').fill('Saved title');
  await expect(page.locator('#save-status')).toContainText('Im Browser gespeichert');
  await page.locator('#project-text').fill('Latest words before leaving');
  await expect(page.locator('#save-status')).toContainText('Noch nicht gespeichert');
  await reloadEditor(page);
  await expect(page.locator('#project-text')).toHaveValue('Latest words before leaving');
});

test('PWA manifest and service worker are available in production preview', async ({ page }) => {
  await page.goto('/');
  // Use the browser's network stack: the separate Node HTTP fixture can be
  // challenged by the Stage host even when browser visitors have access.
  const [manifestResponse, swResponse] = await page.evaluate(async () =>
    Promise.all(['/manifest.webmanifest', '/sw.js'].map(async path => {
      const response = await fetch(path);
      return { status: response.status, text: await response.text() };
    })),
  );
  expect(manifestResponse.status).toBe(200);
  const manifest = JSON.parse(manifestResponse.text);
  expect(manifest.name).toBe('Prompter');
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === 'maskable')).toBe(true);

  expect(swResponse.status).toBe(200);
  const serviceWorkerText = swResponse.text;
  expect(serviceWorkerText).toContain('precacheAndRoute');
  expect(serviceWorkerText).toContain('logo.png');
  expect(serviceWorkerText).not.toContain('icons.svg');
  expect(serviceWorkerText.match(/icons\/icon-192\.png/g)).toHaveLength(1);
  expect(serviceWorkerText.match(/manifest\.webmanifest/g)).toHaveLength(1);
});

test('service worker keeps the app shell navigable offline', async ({ page, context }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('Offline draft remains available');
  await expect(page.locator('#save-status')).toContainText('Im Browser gespeichert');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>(resolve => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
    }
  });

  try {
    await context.setOffline(true);
    expect(await page.evaluate(() => navigator.onLine)).toBe(false);
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('#btn-present')).toBeVisible();
    await expect(page.locator('#project-text')).toHaveValue('Offline draft remains available');
    expect(await page.evaluate(async () => {
      try {
        await fetch(`/offline-network-probe?${Date.now()}`, { cache: 'no-store' });
        return false;
      } catch {
        return true;
      }
    })).toBe(true);
  } finally {
    await context.setOffline(false);
  }
});

test('can type text and use presentation controls', async ({ page }) => {
  await page.goto('/');

  await disableCountdown(page);
  await page.locator('#project-duration').fill('0.5');
  await page.locator('#project-duration').press('Tab');
  await page.locator('#project-text').fill('Willkommen zum Teleprompter Test!\n\n'.repeat(30));
  await expect(page.locator('#word-count')).toHaveText('120');
  await expect(page.locator('#read-time')).toHaveText('0:55');
  await page.locator('#btn-present').click();

  await expect(page.locator('#prompter-text')).toContainText('Willkommen zum Teleprompter Test!');
  await expect(page.locator('#btn-playpause')).toHaveText('Start');

  await page.keyboard.press('Space');
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
  await expect(page.locator('#time-elapsed')).not.toHaveText('0:00');

  await page.keyboard.press('Space');
  await expect(page.locator('#btn-playpause')).toHaveText('Weiter');

  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.speed-indicator')).toHaveText('1.5x');

  await page.keyboard.press('KeyR');
  await expect(page.locator('#time-elapsed')).toHaveText('0:00');

  await page.keyboard.press('Escape');
  await expect(page.locator('.pitch-history')).toContainText('Abgebrochen');
});

test('preview reflects settings without recording pitch history', async ({ page }) => {
  await page.goto('/');

  await page.locator('#project-text').fill('# Abschnitt\n\nVorschau Text');
  await page.locator('#btn-preview').click();
  await expect(page.locator('#prompter-text h1')).toHaveText('Abschnitt');
  // Preview is playable (no countdown), so play is enabled immediately.
  await expect(page.locator('#btn-playpause')).toBeEnabled();

  const previewFontSize = page.locator('#preview-fontsize');
  await previewFontSize.fill('80');
  await previewFontSize.press('Tab');
  await expect(previewFontSize).toHaveValue('80');
  await expect(page.locator('#prompter-text')).toHaveCSS('font-size', '80px');
  await page.locator('#btn-playpause').click();
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
  await page.locator('#btn-reset').click();
  await expect(page.locator('#btn-playpause')).toHaveText('Start');
  await expect(page.locator('#time-elapsed')).toHaveText('0:00');
  await expect(page.locator('#prompter-text')).toHaveCSS('font-size', '80px');
  await page.locator('#preview-mirror').selectOption('true');
  await expect
    .poll(async () => page.locator('#prompter-text').evaluate(el => (el as HTMLElement).style.transform))
    .toContain('scaleX(-1)');

  await page.keyboard.press('Escape');
  await expect(page.locator('.pitch-history')).toContainText('Noch keine Durchläufe gespeichert.');
});

test('short presentations keep timer progress even when no scrolling is needed', async ({ page }) => {
  await page.goto('/');

  await disableCountdown(page);
  await page.locator('#project-duration').fill('0.5');
  await page.locator('#project-duration').press('Tab');
  await page.locator('#project-text').fill('Kurz.');
  await page.locator('#btn-present').click();

  await page.keyboard.press('Space');
  await page.waitForTimeout(250);

  await expect(page.locator('#time-remaining')).not.toHaveText('0:00');
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
});

test('completed presentation runs are recorded once', async ({ page }) => {
  await page.goto('/');

  await disableCountdown(page);
  await page.locator('#project-duration').fill('0.1');
  await page.locator('#project-duration').press('Tab');
  await page.locator('#project-text').fill('Automatischer Abschluss\n\n'.repeat(220));
  await page.locator('#btn-present').click();

  for (let index = 0; index < 30; index++) {
    await page.keyboard.press('ArrowUp');
  }
  await page.keyboard.press('Space');

  await expect(page.locator('#btn-playpause')).toHaveText('Ende', { timeout: 8000 });
  await page.keyboard.press('Escape');

  await expect(page.locator('.pitch-history')).toContainText('Abgeschlossen');
  await expect(page.locator('.pitch-history__item')).toHaveCount(1);
});

test('imported project immediately updates the visible editor', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('Aktueller Entwurf');

  await page.setInputFiles('#file-import', {
    name: 'import.prompter',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        version: '1.0',
        title: 'Importiert',
        text: 'Importierter Text',
        targetDurationSeconds: 120,
        manualSpeed: 1,
        fontSize: 64,
        lineHeight: 1.5,
        theme: 'light',
        mirrorMode: false,
        focusLine: true,
        countdownEnabled: false,
        updatedAt: new Date().toISOString(),
      }),
    ),
  });

  await expect(page.locator('#project-title')).toHaveValue('Importiert');
  await expect(page.locator('#project-text')).toHaveValue('Importierter Text');
  await expect(page.locator('#project-fontsize')).toHaveValue('64');
});

test('imports text and markdown scripts directly into the editor', async ({ page }) => {
  await page.goto('/');

  await page.setInputFiles('#file-import', {
    name: 'pitch-notizen.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('# Pitch\n\nDirekt importierter Skripttext.'),
  });

  await expect(page.locator('#project-title')).toHaveValue('pitch-notizen');
  await expect(page.locator('#project-text')).toHaveValue('# Pitch\n\nDirekt importierter Skripttext.');
});

test('rejects oversized project files without modifying the draft', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());

  await page.goto('/');
  await page.locator('#project-text').fill('Bleibt erhalten');

  await page.setInputFiles('#file-import', {
    name: 'too-large.prompter',
    mimeType: 'application/json',
    buffer: Buffer.from('x'.repeat(500_001)),
  });

  await expect(page.locator('#project-text')).toHaveValue('Bleibt erhalten');
});


test('loads and clears pitch history from local storage', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'prompter_pitch_history_v1',
      JSON.stringify({
        version: 1,
        records: [
          {
            id: 'run-1',
            date: '2026-01-02T03:04:05.000Z',
          targetDurationSeconds: 90,
          actualDurationSeconds: 75,
          wordCount: 180,
          status: 'completed',
        },
        ],
      }),
    );
  });
  page.on('dialog', dialog => dialog.accept());

  await page.goto('/');

  await expect(page.locator('.pitch-history')).toContainText('Pitch-Verlauf');
  await expect(page.locator('.pitch-history')).toContainText('Abgeschlossen');
  await expect(page.locator('.pitch-history')).toContainText('1:15');
  await expect(page.locator('#analytics-panel')).toContainText('144 WPM');
  await page.locator('#btn-clear-pitch-history').click();
  await expect(page.locator('.pitch-history')).toContainText('Noch keine Durchläufe gespeichert.');
});

test('undo restores reset draft and cleared pitch history', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());

  await page.goto('/');
  await page.locator('#project-title').fill('Undo Projekt');
  await page.locator('#project-text').fill('Dieser Entwurf kommt zurueck.');
  await page.locator('#btn-reset-project').click();
  await page.locator('#btn-undo-last-action').click();
  await expect(page.locator('#project-title')).toHaveValue('Undo Projekt');
  await expect(page.locator('#project-text')).toHaveValue('Dieser Entwurf kommt zurueck.');

  await page.evaluate(() => {
    window.localStorage.setItem(
      'prompter_pitch_history_v1',
      JSON.stringify({
        version: 1,
        records: [
          {
            id: 'run-undo',
            date: '2026-01-02T03:04:05.000Z',
            targetDurationSeconds: 60,
            actualDurationSeconds: 60,
            wordCount: 120,
            status: 'completed',
          },
        ],
      }),
    );
  });
  await reloadEditor(page);
  await page.locator('#btn-clear-pitch-history').click();
  await page.locator('#btn-undo-last-action').click();
  await expect(page.locator('.pitch-history')).toContainText('Abgeschlossen');
});

test('reset clears pending editor text updates', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());

  await page.goto('/');
  await page.locator('#project-text').fill('This pending text must not return after reset.');
  await page.locator('#btn-reset-project').click();

  await expect(page.locator('#project-text')).toHaveValue(/Hallo und herzlich willkommen/);
  await page.waitForTimeout(250);
  await expect(page.locator('#project-text')).toHaveValue(/Hallo und herzlich willkommen/);
});

test('language switch updates visible and accessible shell text', async ({ page }) => {
  await page.goto('/');

  await page.locator('#lang-select').selectOption('en');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#lang-select')).toHaveAccessibleName('Language');
  await expect(page.locator('#lang-select')).toHaveValue('en');
  await expect(page.locator('#btn-present')).toContainText('Present');
  await reloadEditor(page);
  if (test.info().project.name === 'webkit') await page.locator('.skip-link').focus();
  else await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.locator('.shortcuts-panel summary').click();
  await expect(page.locator('.shortcuts-panel')).toContainText('Keyboard shortcuts');

  await page.goto('/#/datenschutz');
  await expect(page.locator('.markdown-body h1')).toHaveText('Privacy Policy');
  await expect(page.locator('.markdown-body')).toContainText('Cloudflare Web Analytics');
  await expect(page.locator('.markdown-body')).not.toContainText('No Tracking');
});

test('all five languages have content pages and preserve the draft', async ({ page }) => {
  const aboutHeadings: Record<string, string> = {
    de: 'Über Prompter', en: 'About Prompter', fr: 'À propos de Prompter',
    es: 'Acerca de Prompter', nl: 'Over Prompter',
  };
  await page.goto('/');
  await page.locator('#project-text').fill('My unchanged draft');
  await page.goto('/#/hilfe');
  await page.locator('.back-link').click();

  for (const language of ['de', 'en', 'fr', 'es', 'nl']) {
    await page.locator('#lang-select').selectOption(language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('#project-text')).toHaveValue('My unchanged draft');

    for (const route of ['hilfe', 'ueber', 'fuer-lehrkraefte', 'unterstuetzung', 'agb', 'datenschutz', 'impressum']) {
      await page.goto(`/#/${route}`);
      await expect(page.locator('.markdown-body h1')).toBeVisible();
      if (route === 'ueber') await expect(page.locator('.markdown-body h1')).toHaveText(aboutHeadings[language]);
      await page.goto('/');
    }
  }
});

test('opening the local example requires confirmation and preserves a cancelled draft', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('Keep this script');
  await page.goto('/#/beispiele');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#load-example').click();
  await page.goto('/');
  await expect(page.locator('#project-text')).toHaveValue('Keep this script');

  await page.goto('/#/beispiele');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#load-example').click();
  await expect(page.locator('#project-text')).toContainText('Photosynthese');
});

test('export and sanitized presentation work under production CSP', async ({ page, browserName }) => {
  const cspErrors: string[] = [];
  page.on('console', message => {
    const text = message.text();
    // Cloudflare can add a report-only policy to the Stage response. Those
    // messages are only logged and do not block a script, so they are not
    // violations of the enforced policy.
    const isReportOnly = text.startsWith('[Report Only]') || /policy is report-only|Content-Security-Policy \(Report-Only\)/i.test(text);
    if (!isReportOnly && /Content[- ]Security[- ]Policy|violates|Refused/.test(text)) {
      cspErrors.push(text);
    }
  });

  await page.goto('/');
  await disableCountdown(page);
  await openSettingsGroups(page);
  await page.locator('#project-title').fill('Runtime / Audit: File?');
  await page.locator('#project-fontsize').fill('72');
  await page.locator('#project-fontsize').press('Tab');
  await page.locator('#project-lineheight').fill('1.8');
  await page.locator('#project-lineheight').press('Tab');
  await page.locator('#project-fontfamily').selectOption('serif');
  await page.locator('#project-textcolor').selectOption('highContrast');
  await page.locator('#project-text').fill('# Heading\n\n<img src=x onerror="window.__xss=1">[bad](javascript:alert(1))\n\n<span style="color:red">styled</span>\n\n**safe**');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#btn-export').click();
  const download = await downloadPromise;
  // Linux WebKit reports spaces as underscores in the suggested download name.
  const expectedFilename = browserName === 'webkit' && process.platform === 'linux'
    ? 'Runtime_-_Audit-_File-.prompter'
    : 'Runtime - Audit- File-.prompter';
  expect(download.suggestedFilename()).toBe(expectedFilename);

  const path = await download.path();
  expect(path).toBeTruthy();
  const exported = JSON.parse(await readFile(path!, 'utf8'));
  expect(exported.title).toBe('Runtime / Audit: File?');
  expect(exported.text).toContain('window.__xss');
  expect(exported.lineHeight).toBe(1.8);
  expect(exported.fontFamily).toBe('serif');
  expect(exported.textColorTheme).toBe('highContrast');

  await page.locator('input[name="focusLine"][value="true"]').check({ force: true });
  await page.locator('input[name="mirror"][value="true"]').check({ force: true });
  await page.locator('#btn-present').click();

  await expect(page.locator('#prompter-text')).toBeVisible();
  await expect(page.locator('#prompter-text h1')).toHaveText('Heading');
  await expect(page.locator('.focus-line')).toBeVisible();
  await expect(page.locator('#prompter-text')).toHaveCSS('font-size', '72px');
  const lineHeight = await page.locator('#prompter-text').evaluate(element =>
    parseFloat(getComputedStyle(element).lineHeight));
  expect(lineHeight).toBeCloseTo(129.6, 1);
  await expect(page.locator('#prompter-text')).not.toContainText('javascript:');
  const renderedHtml = await page.locator('#prompter-text').innerHTML();
  expect(renderedHtml).not.toContain('onerror');
  expect(renderedHtml).not.toContain('javascript:');
  expect(renderedHtml).not.toContain('style=');
  expect(await page.locator('#prompter-text').evaluate(el => el.style.transform)).toContain('scaleX(-1)');
  if (process.env.STAGE_BASE_URL) {
    // Cloudflare injects its challenge precursor as an inline script into the
    // live response. Our strict CSP blocks it; no application script is inline.
    const inlineScripts = await page.locator('script:not([src])').allTextContents();
    const challengeScripts = inlineScripts.filter(script => script.startsWith('window.__CF$cv$params='));
    expect(inlineScripts).toEqual(challengeScripts);
    const blockedChallengeErrors = cspErrors.filter(error =>
      /Executing inline script violates.*Content Security Policy|Refused to execute a script because its hash|Content-Security-Policy:.*blocked an inline script \(script-src(?:-elem)?\)/.test(error));
    expect(cspErrors).toEqual(blockedChallengeErrors);
    expect(blockedChallengeErrors).toHaveLength(challengeScripts.length);
  } else {
    expect(cspErrors).toEqual([]);
  }
});

test('analytics history exports as CSV', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'prompter_pitch_history_v1',
      JSON.stringify({
        version: 1,
        records: [
          {
            id: 'run,csv',
            date: '2026-01-02T03:04:05.000Z',
            targetDurationSeconds: 60,
            actualDurationSeconds: 45,
            wordCount: 120,
            status: 'completed',
          },
        ],
      }),
    );
  });
  await page.goto('/');

  await expect(page.locator('#analytics-panel')).toContainText('160 WPM');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#btn-export-pitch-history').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('pitch-history.csv');
  const path = await download.path();
  expect(path).toBeTruthy();
  const csv = await readFile(path!, 'utf8');
  expect(csv).toContain('"run,csv"');
  expect(csv).toContain('wordsPerMinute');
});

test('content routes render concrete pages', async ({ page }) => {
  await page.goto('/#/hilfe');
  await expect(page.locator('.markdown-body h1')).toHaveText('Hilfe');
  await expect(page.locator('.markdown-body')).toContainText('Projekt speichern');

  await page.goto('/#/datenschutz');
  await expect(page.locator('.markdown-body h1')).toHaveText('Datenschutzerklärung');
  await expect(page.locator('.markdown-body')).toContainText('prompter_project_v1');
});

test('mobile editor and presentation do not overflow horizontally', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);

  await disableCountdown(page);
  await page.locator('#project-text').fill('Mobiler Prompter Test\n\n'.repeat(40));
  await page.locator('#btn-present').click();

  await expect(page.locator('#prompter-text')).toBeVisible();
  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);
});

test('phone and tablet presentation controls stay outside the teleprompter viewport', async ({ page }) => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 834, height: 1194 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await disableCountdown(page);
    await page.locator('#project-text').fill('# Mobiler Test\n\n'.repeat(40));
    await page.locator('#btn-present').click();

    const textViewport = await page.locator('#prompter-viewport').boundingBox();
    const footer = await page.locator('.presentation-footer').boundingBox();
    expect(textViewport).toBeTruthy();
    expect(footer).toBeTruthy();
    expect(footer!.y).toBeGreaterThanOrEqual(textViewport!.y + textViewport!.height - 1);

    for (const selector of ['#btn-slower', '#btn-faster', '#btn-section-prev', '#btn-section-next', '#btn-reset', '#btn-playpause']) {
      const box = await page.locator(selector).boundingBox();
      expect(box).toBeTruthy();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }

    const speedBefore = await page.locator('.speed-indicator').textContent();
    await page.locator('#btn-faster').click();
    await expect(page.locator('.speed-indicator')).not.toHaveText(speedBefore ?? '');
    await page.locator('#btn-playpause').click();
    await expect(page.locator('#btn-playpause')).toHaveText('Pause');
    await page.keyboard.press('Escape');
  }
});

test('phone and tablet preview chrome stays outside the teleprompter viewport', async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 834, height: 1194 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.locator('#project-text').fill('# Vorschau-Test\n\n'.repeat(40));
    await page.locator('#btn-preview').click();

    const settings = await page.locator('.preview-settings').boundingBox();
    const textViewport = await page.locator('#prompter-viewport').boundingBox();
    const footer = await page.locator('.presentation-footer').boundingBox();
    expect(settings).toBeTruthy();
    expect(textViewport).toBeTruthy();
    expect(footer).toBeTruthy();
    expect(settings!.y + settings!.height).toBeLessThanOrEqual(textViewport!.y + 1);
    expect(footer!.y).toBeGreaterThanOrEqual(textViewport!.y + textViewport!.height - 1);
    await expect
      .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
      .toBe(true);

    await page.keyboard.press('Escape');
    await expect(page.locator('.pitch-history')).toContainText('Noch keine Durchläufe gespeichert.');
  }
});

test('responsive shell and footer remain reachable without overflow', async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 360, height: 740 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');

    await expect(page.locator('.app-footer')).toHaveCSS('position', 'static');
    await expect.poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth)).toBe(true);
    const main = await page.locator('#app').boundingBox();
    const footer = await page.locator('.app-footer').boundingBox();
    expect(main).toBeTruthy();
    expect(footer).toBeTruthy();
    expect(footer!.y).toBeGreaterThanOrEqual(main!.y + main!.height - 1);

    const language = await page.locator('#lang-select').boundingBox();
    const support = await page.locator('.support-link').boundingBox();
    expect(language?.height).toBeGreaterThanOrEqual(44);
    expect(support?.height).toBeGreaterThanOrEqual(44);
    for (const route of ['hilfe', 'beispiele', 'ueber', 'agb', 'impressum', 'datenschutz', 'unterstuetzung']) {
      await expect(page.locator(`.footer-nav a[href="/${route}/"]`)).toBeVisible();
    }
    if (viewport.width <= 800) {
      const text = await page.locator('.preview-panel').boundingBox();
      const settings = await page.locator('.editor-panel').boundingBox();
      expect(text!.y).toBeLessThan(settings!.y);
    }

    const exportAction = page.locator('#btn-export');
    await exportAction.scrollIntoViewIfNeeded();
    const actionBox = await exportAction.boundingBox();
    const footerAfterScroll = await page.locator('.app-footer').boundingBox();
    expect(actionBox).toBeTruthy();
    expect(footerAfterScroll).toBeTruthy();
    expect(footerAfterScroll!.y).toBeGreaterThanOrEqual(actionBox!.y + actionBox!.height - 1);
  }
});

test('large fonts and high contrast keep keyboard and layout paths usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await disableCountdown(page);
  await openSettingsGroups(page);
  await page.locator('#project-theme').selectOption('highContrast');
  await page.locator('#project-textcolor').selectOption('highContrast');
  await page.locator('#project-fontsize').fill('160');
  await page.locator('#project-fontsize').press('Tab');
  await page.locator('#project-lineheight').fill('2.4');
  await page.locator('#project-lineheight').press('Tab');
  await page.locator('#project-text').fill('# Abschnitt\n\nGroßer Text\n\n---\n\nWeiterer Abschnitt');
  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);

  await page.locator('#btn-present').click();
  await expect(page.locator('.progress-track')).toHaveAttribute('role', 'progressbar');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#prompter-text')).toBeVisible();
  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);
});

test('display settings use compact responsive layout', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await openSettingsGroups(page);

  const desktopColumns = await page.locator('.settings-grid').evaluate(element => {
    return getComputedStyle(element).gridTemplateColumns.split(' ').length;
  });
  expect(desktopColumns).toBe(2);

  const fontSizeBox = await page.locator('#project-fontsize').boundingBox();
  const lineHeightBox = await page.locator('#project-lineheight').boundingBox();
  expect(fontSizeBox).toBeTruthy();
  expect(lineHeightBox).toBeTruthy();
  expect(Math.abs(fontSizeBox!.y - lineHeightBox!.y)).toBeLessThan(4);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileColumns = await page.locator('.settings-grid').evaluate(element => {
    return getComputedStyle(element).gridTemplateColumns.split(' ').length;
  });
  expect(mobileColumns).toBe(1);
  await expect
    .poll(async () => page.evaluate(() => document.body.scrollWidth <= window.innerWidth))
    .toBe(true);
});

test('duration presets and custom duration share one compact control', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');

  await expect(page.locator('.duration-control')).toContainText('Zieldauer');
  await expect(page.locator('.duration-control')).toContainText('Benutzerdefiniert');
  const presetBox = await page.locator('[data-timer-preset="60"]').boundingBox();
  const durationBox = await page.locator('#project-duration').boundingBox();
  expect(presetBox).toBeTruthy();
  expect(durationBox).toBeTruthy();
  expect(Math.abs(presetBox!.y - durationBox!.y)).toBeLessThan(16);

  await page.locator('[data-timer-preset="90"]').click();
  await expect(page.locator('#project-duration')).toHaveValue('1.5');
});

test('footer links to the public school app directory with a safe external target', async ({ page }) => {
  await page.goto('/');

  const moreApps = page.locator('.more-apps-link');
  await expect(moreApps).toBeVisible();
  await expect(moreApps).toHaveText('Weitere Apps');
  await expect(moreApps).toHaveAttribute('href', 'https://haak3.de/apps-fur-die-schule/');
  await expect(moreApps).toHaveAttribute('target', '_blank');
  await expect(moreApps).toHaveAttribute('rel', /noopener/);

  const box = await moreApps.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThanOrEqual(44);
});

test('repository link shows a tooltip on hover and keyboard focus', async ({ page }) => {
  await page.goto('/');

  const tooltip = page.locator('.github-link__tooltip');
  await expect(tooltip).toHaveCount(1);
  await expect(tooltip).toHaveAttribute('aria-hidden', 'true');
  await expect(tooltip).toHaveText('Prompter auf GitHub');
  await expect(tooltip).toBeHidden();

  await page.locator('.github-link').hover();
  await expect(tooltip).toBeVisible();

  await page.locator('.github-link').focus();
  await expect(tooltip).toBeVisible();

  const box = await page.locator('.github-link').boundingBox();
  expect(box).toBeTruthy();
  // Firefox may report 43.999938 for an exact 44 CSS-pixel target.
  expect(Number(box!.height.toFixed(2))).toBeGreaterThanOrEqual(44);
  expect(Number(box!.width.toFixed(2))).toBeGreaterThanOrEqual(44);
});

test('advanced settings are collapsed by default and operable with the keyboard', async ({ page }) => {
  await page.goto('/');

  const groups = page.locator('details.settings-disclosure');
  await expect(groups).toHaveCount(3);
  await expect(groups.nth(0).locator('summary')).toHaveText('Darstellung');
  await expect(groups.nth(1).locator('summary')).toHaveText('Fokus-Linie');
  await expect(groups.nth(2).locator('summary')).toHaveText('Wiedergabe');
  await expect(page.locator('#project-fontsize')).toBeHidden();

  const closedBody = groups.nth(0).locator('.settings-disclosure__body');
  await expect(closedBody).toHaveCSS('display', 'none');
  await expect(page.locator('.shortcuts-panel dl')).toHaveCSS('display', 'none');

  await groups.nth(0).locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#project-fontsize')).toBeVisible();
  await expect(closedBody).toHaveCSS('display', 'grid');

  await page.locator('#project-fontsize').fill('72');
  await page.locator('#project-fontsize').press('Tab');
  await expect(page.locator('#project-fontsize')).toHaveValue('72');
  await expect(page.locator('#save-status')).toContainText('Im Browser gespeichert');
});

test('contact page is reachable from the footer and keeps the current draft', async ({ page }) => {
  await page.goto('/');
  await page.locator('#project-text').fill('Entwurf vor dem Kontakt');
  await expect(page.locator('#save-status')).toContainText('Im Browser gespeichert');

  await page.locator('.footer-nav a[href="/kontakt/"]').click();
  await expect(page.locator('article h1')).toHaveText('Kontakt');
  await expect(page.locator('article')).toContainText('apps@haak3.de');
  await expect(page.locator('article a[href^="https://haak3.atlassian.net/"]').first()).toHaveAttribute('target', '_blank');

  await page.locator('.app-header .brand').click();
  await expect(page.locator('#project-text')).toHaveValue('Entwurf vor dem Kontakt');
});
