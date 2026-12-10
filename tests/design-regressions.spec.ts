import { reloadEditor } from './reloadEditor';
import { expect, test, type Locator, type Page } from '@playwright/test';

const languages = ['de', 'en', 'fr', 'es', 'nl'] as const;

async function openSettings(page: Page) {
  for (const summary of await page.locator('.settings-disclosure > summary').all()) {
    await summary.click();
  }
}

async function expectTouchTarget(control: Locator) {
  const box = await control.boundingBox();
  expect(box, `Missing target: ${await control.getAttribute('id')}`).not.toBeNull();
  // Firefox can report 43.999996 for an exact 44 CSS-pixel target.
  expect(Number(box!.width.toFixed(2)), `Width: ${await control.getAttribute('id')}`).toBeGreaterThanOrEqual(44);
  expect(Number(box!.height.toFixed(2)), `Height: ${await control.getAttribute('id')}`).toBeGreaterThanOrEqual(44);
}

// WCAG relative luminance, measured from the colors the browser actually paints.
function contrast(first: string, second: string): number {
  const luminance = (color: string) => {
    const [red, green, blue] = color.match(/[\d.]+/g)!.slice(0, 3).map(Number)
      .map(value => value / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('appearance modes keep hovered actions, fields and content links readable', async ({ page }) => {
  await page.goto('/');
  await openSettings(page);
  for (const theme of ['light', 'dark', 'highContrast']) {
    await page.locator('#project-theme').selectOption(theme);
    for (const selector of ['#btn-preview', '#btn-present', '#btn-export']) {
      const action = page.locator(selector);
      await action.hover();
      await expect.poll(async () => {
        const colors = await action.evaluate(element => {
          const style = getComputedStyle(element);
          return [style.color, style.backgroundColor];
        });
        return contrast(colors[0], colors[1]);
      }).toBeGreaterThanOrEqual(4.5);
    }
    await page.locator('.project-menu [data-creator-action-trigger]').click();
    for (const selector of ['#btn-import', '#btn-save-project', '#btn-reset-project']) {
      const action = page.locator(selector);
      await action.hover();
      await expect.poll(async () => {
        const colors = await action.evaluate(element => {
          const style = getComputedStyle(element);
          return [style.color, style.backgroundColor];
        });
        return contrast(colors[0], colors[1]);
      }).toBeGreaterThanOrEqual(4.5);
    }
    await page.keyboard.press('Escape');
    const colors = await page.locator('#project-title').evaluate(element => {
      const style = getComputedStyle(element);
      return [style.borderTopColor, style.backgroundColor];
    });
    expect(contrast(colors[0], colors[1])).toBeGreaterThanOrEqual(3);
  }
  await page.locator('#project-theme').selectOption('dark');
  await page.goto('/#/hilfe');
  const link = page.locator('.markdown-body a').first();
  const colors = await link.evaluate(element => [
    getComputedStyle(element).color,
    getComputedStyle(document.documentElement).backgroundColor,
  ]);
  expect(contrast(colors[0], colors[1])).toBeGreaterThanOrEqual(4.5);
});

test('central editor and recovery controls retain touch targets', async ({ page }) => {
  await page.goto('/');
  await openSettings(page);
  for (const control of await page.locator([
    '.editor-action-bar [data-creator-action-trigger]', '[data-creator-menu-trigger]', '[data-timer-preset]', '#project-title',
    '#project-duration', '#project-fontsize', '#project-lineheight', '#project-fontfamily',
    '#project-theme', '#project-textcolor', '#project-focus-position',
    '#btn-export-pitch-history', '#btn-clear-pitch-history',
    '.settings-disclosure > summary', '.shortcuts-panel > summary',
  ].join(',')).all()) {
    await expectTouchTarget(control);
  }
  await page.locator('.project-menu [data-creator-action-trigger]').click();
  for (const item of await page.locator('#creator-project-menu button').all()) {
    await expectTouchTarget(item);
  }
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#btn-reset-project').click();
  await expectTouchTarget(page.locator('#btn-undo-last-action'));
});

for (const width of [320, 390]) {
  test(`mobile ${width}px keeps a usable writing area and compact actions in all languages`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    for (const language of languages) {
      await page.locator('#lang-select').selectOption(language);
      const editorBox = await page.locator('#project-text').boundingBox();
      expect(editorBox!.height).toBeGreaterThanOrEqual(280);
      const actionsBox = await page.locator('.editor-action-bar').boundingBox();
      expect(actionsBox!.height).toBeLessThan(180);
      for (const action of await page.locator('.editor-action-bar [data-creator-action-trigger]').all()) {
        await expectTouchTarget(action);
        expect(await action.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
      }
      await openSettings(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });
}

test('number editing preserves intermediate keystrokes and commits on leaving the field', async ({ page }) => {
  await page.goto('/');
  await openSettings(page);
  const font = page.locator('#project-fontsize');
  await font.fill('');
  await expect(font).toHaveValue('');
  await font.pressSequentially('8');
  await expect(font).toHaveValue('8');
  await font.pressSequentially('0');
  await font.press('Tab');
  await expect(font).toHaveValue('80');

  const lineHeight = page.locator('#project-lineheight');
  await lineHeight.fill('');
  await lineHeight.pressSequentially('1');
  await expect(lineHeight).toHaveValue('1');
  await lineHeight.pressSequentially('.8');
  await lineHeight.press('Tab');
  await expect(lineHeight).toHaveValue('1.8');

  const duration = page.locator('#project-duration');
  await duration.fill('');
  await expect(duration).toHaveValue('');
  await duration.pressSequentially('0.5');
  await duration.press('Tab');
  await expect(duration).toHaveValue('0.5');
  await reloadEditor(page);
  await expect(page.locator('#project-fontsize')).toHaveValue('80');
  await expect(page.locator('#project-lineheight')).toHaveValue('1.8');
  await expect(page.locator('#project-duration')).toHaveValue('0.5');

  await page.locator('#btn-preview').click();
  const previewFont = page.locator('#preview-fontsize');
  await previewFont.fill('');
  await expect(previewFont).toHaveValue('');
  await previewFont.pressSequentially('9');
  await expect(previewFont).toHaveValue('9');
  await previewFont.pressSequentially('6');
  await previewFont.press('Tab');
  await expect(page.locator('#prompter-text')).toHaveCSS('font-size', '96px');
  await previewFont.fill('');
  await previewFont.press('Tab');
  await expect(previewFont).toHaveValue('96');
  const previewLineHeight = page.locator('#preview-lineheight');
  await previewLineHeight.fill('');
  await previewLineHeight.pressSequentially('1');
  await expect(previewLineHeight).toHaveValue('1');
  await previewLineHeight.pressSequentially('.7');
  await previewLineHeight.press('Tab');
  await expect(previewLineHeight).toHaveValue('1.7');
  await page.keyboard.press('Escape');
  await expect(page.locator('#project-fontsize')).toHaveValue('96');
  await expect(page.locator('#project-lineheight')).toHaveValue('1.7');
});

test('support and contact actions work as touch targets on static and legacy pages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const language of languages) {
    const prefix = language === 'de' ? '' : `/${language}`;
    await page.goto('/');
    await page.locator('#lang-select').selectOption(language);
    for (const path of [`${prefix}/unterstuetzung/`, '/#/unterstuetzung']) {
      await page.goto(path);
      const coffee = page.locator('.markdown-body .support-cta');
      await expectTouchTarget(coffee);
      await expect(coffee.locator('svg')).toHaveCount(2);
      for (const icon of await coffee.locator('svg').all()) {
        await expect(icon).toHaveAttribute('aria-hidden', 'true');
      }
      await expect(coffee).toHaveAttribute('target', '_blank');
      await expect(coffee).toHaveAttribute('rel', /noopener/);
      await expect(page.locator('.support-page__hero')).toHaveCount(1);
      for (const pill of await page.locator('.support-page__links a').all()) {
        await expectTouchTarget(pill);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    for (const path of [`${prefix}/kontakt/`, '/#/kontakt']) {
      await page.goto(path);
      const feedback = page.locator('.contact-page__links a');
      await expect(feedback).toHaveCount(2);
      for (const link of await feedback.all()) {
        await expectTouchTarget(link);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /noopener/);
      }
      const profiles = page.locator('.contact-page__profiles a').filter({ hasText: /LinkedIn|Instagram|Threads/ });
      await expect(profiles).toHaveCount(3);
      for (const profile of await profiles.all()) {
        await expectTouchTarget(profile);
        await expect(profile).toHaveAttribute('target', '_blank');
        await expect(profile).toHaveAttribute('rel', /noopener/);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});


test('reload preserves a valid number even while the field is still focused', async ({ page }) => {
  await page.goto('/');
  await openSettings(page);
  await page.locator('#project-fontsize').fill('96');
  await reloadEditor(page);
  await expect(page.locator('#project-fontsize')).toHaveValue('96');
});


test('closing preview preserves a valid number without requiring Tab', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-preview').click();
  await page.locator('#preview-fontsize').fill('96');
  await page.keyboard.press('Escape');
  await expect(page.locator('#project-fontsize')).toHaveValue('96');
});
