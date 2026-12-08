import { expect, test, type Page } from '@playwright/test';

const sectionText = ['Erster Abschnitt', 'Zweiter Abschnitt', 'Dritter Abschnitt']
  .map(title => `# ${title}\n\n${'Ein Skript braucht Zeit zum Lesen und Raum für Pausen. '.repeat(60)}`)
  .join('\n\n');

async function openProject(page: Page, text = sectionText, targetDurationSeconds = 60) {
  await page.addInitScript(({ text, targetDurationSeconds }) => {
    localStorage.setItem('prompter_language', 'de');
    localStorage.setItem('prompter_project_v1', JSON.stringify({
      version: '1.0',
      title: 'Runtime-Regression',
      text,
      targetDurationSeconds,
      countdownEnabled: false,
    }));
  }, { text, targetDurationSeconds });
  await page.goto('/');
}

async function freezeClock(page: Page) {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1_000));
}

for (const seconds of [60, 90, 120]) {
  test(`${seconds}s preset runs at neutral tempo for its target duration`, async ({ page }) => {
    await openProject(page);
    await freezeClock(page);
    await page.locator(`[data-timer-preset="${seconds}"]`).click({ force: true });
    await page.locator('#btn-present').click({ force: true });
    await page.clock.runFor(100);

    const progress = page.getByRole('progressbar', { name: 'Fortschritt der Präsentation' });
    await expect(progress).toHaveAttribute('aria-valuenow', '0');
    await expect(page.locator('.speed-indicator')).toHaveText('1.0x');
    await page.locator('#btn-playpause').click({ force: true });
    await page.clock.fastForward(seconds * 500);

    const halfway = Number(await progress.getAttribute('aria-valuenow'));
    expect(halfway).toBeGreaterThanOrEqual(49);
    expect(halfway).toBeLessThanOrEqual(51);
    await expect(page.locator('#btn-playpause')).toHaveText('Pause');

    await page.clock.fastForward(seconds * 500 + 100);
    await expect(page.locator('#btn-playpause')).toHaveText('Ende');
    await expect(progress).toHaveAttribute('aria-valuenow', '100');
    const run = await page.evaluate(() => JSON.parse(localStorage.getItem('prompter_pitch_history_v1')!).records[0]);
    expect(run.status).toBe('completed');
    expect(run.targetDurationSeconds).toBe(seconds);
    expect(run.actualDurationSeconds).toBe(seconds);
  });
}

test('a script without scrolling still waits for the full target duration', async ({ page }) => {
  await openProject(page, '', 10);
  await freezeClock(page);
  await page.locator('#btn-present').click({ force: true });
  await page.clock.runFor(100);
  const distance = await page.locator('#prompter-text').evaluate(element =>
    Math.max(0, element.scrollHeight - element.parentElement!.clientHeight));
  expect(distance).toBe(0);
  await page.locator('#btn-playpause').click({ force: true });
  await page.clock.fastForward(5_000);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
  await page.clock.fastForward(5_100);
  await expect(page.locator('#btn-playpause')).toHaveText('Ende');
  const run = await page.evaluate(() => JSON.parse(localStorage.getItem('prompter_pitch_history_v1')!).records[0]);
  expect(run.actualDurationSeconds).toBe(10);
});

test('section arrows follow playback and recover after resetting from the last section', async ({ page }) => {
  await openProject(page, sectionText, 90);
  await freezeClock(page);
  await page.locator('#btn-present').click({ force: true });
  await page.clock.runFor(100);
  const previous = page.locator('#btn-section-prev');
  const next = page.locator('#btn-section-next');
  await expect(previous).toBeDisabled();
  await next.click({ force: true });
  await next.click({ force: true });
  await expect(next).toBeDisabled();

  await page.locator('#btn-reset').click({ force: true });
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  await expect(page.locator('#prompter-text')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');

  await page.locator('#btn-playpause').click({ force: true });
  await page.clock.fastForward(45_000);
  await expect(previous).toBeEnabled();
  await expect(next).toBeEnabled();
  await page.clock.fastForward(30_000);
  await expect(next).toBeDisabled();
  await previous.click({ force: true });
  await expect(next).toBeEnabled();
});

test('preview never acquires a wake lock and pause releases both pending and active locks', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { requests: 0, releases: 0, resolvePending: () => {} };
    Object.assign(window, { runtimeWakeLock: state });
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: async () => {
          state.requests++;
          const sentinel = {
            release: async () => { state.releases++; },
            addEventListener: () => {},
            removeEventListener: () => {},
          };
          if (state.requests === 1) {
            return new Promise(resolve => {
              state.resolvePending = () => resolve(sentinel);
            });
          }
          return sentinel;
        },
      },
    });
  });
  await openProject(page);
  const state = () => page.evaluate(() => {
    const state = (window as typeof window & { runtimeWakeLock: { requests: number; releases: number } }).runtimeWakeLock;
    return { requests: state.requests, releases: state.releases };
  });
  await page.locator('#btn-preview').click();
  await page.locator('#btn-playpause').click();
  await expect(page.locator('#btn-playpause')).toHaveText('Pause');
  expect(await state()).toEqual({ requests: 0, releases: 0 });
  await page.locator('#btn-exit').click();

  await page.locator('#btn-present').click();
  await page.locator('#btn-playpause').click();
  await expect.poll(state).toEqual({ requests: 1, releases: 0 });
  await page.locator('#btn-playpause').click();
  await page.evaluate(() => {
    (window as typeof window & { runtimeWakeLock: { resolvePending: () => void } }).runtimeWakeLock.resolvePending();
  });
  await expect.poll(state).toEqual({ requests: 1, releases: 1 });

  await page.locator('#btn-playpause').click();
  await expect.poll(state).toEqual({ requests: 2, releases: 1 });
  await page.locator('#btn-playpause').click();
  await expect.poll(state).toEqual({ requests: 2, releases: 2 });
});
