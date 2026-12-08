import { expect, type Page } from '@playwright/test';

function editorSnapshot() {
  return {
    timeOrigin: performance.timeOrigin,
    readyState: document.readyState,
    controls: Array.from(document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      '#app input:not([type="file"]), #app select, #app textarea, #lang-select',
    ), element => ({
      key: element.id || element.name,
      value: element.value,
      checked: element instanceof HTMLInputElement && element.type === 'radio' ? element.checked : null,
    })),
    hasEditor: !!document.querySelector('#project-text'),
  };
}

export async function reloadEditor(page: Page) {
  if (page.context().browser()?.browserType().name() !== 'firefox') {
    await page.reload({ waitUntil: 'commit' });
    await expect(page.locator('#project-text')).toBeVisible();
    return;
  }

  // Firefox 151 can strand Playwright's navigation/locator state after reload:
  // https://github.com/microsoft/playwright/issues/42183
  // Verify the actual new document and every persisted field before recovering
  // the driver with the same-URL navigation reported in that upstream issue.
  const before = await page.evaluate(editorSnapshot);
  const url = page.url();
  let recovering = false;
  const reloading = page.reload({ waitUntil: 'commit' }).then(
    () => ({ error: null, duringRecovery: false }),
    (error: Error) => ({ error, duringRecovery: recovering }),
  );

  await expect.poll(async () => {
    try {
      const current = await page.evaluate(editorSnapshot);
      return {
        newDocument: current.timeOrigin !== before.timeOrigin,
        readyState: current.readyState,
        hasEditor: current.hasEditor,
        controls: current.controls,
      };
    } catch (error) {
      if (error instanceof Error && /Execution context was destroyed|Cannot find context/.test(error.message)) return null;
      throw error;
    }
  }, { timeout: 10_000 }).toEqual({
    newDocument: true,
    readyState: 'complete',
    hasEditor: true,
    controls: before.controls,
  });

  recovering = true;
  await page.goto(url, { waitUntil: 'commit' });
  const result = await reloading;
  if (result.error && (!result.duringRecovery || !/ERR_ABORTED|NS_BINDING_ABORTED|Navigation.*interrupted/i.test(result.error.message))) {
    throw result.error;
  }
  await expect(page.locator('#project-text')).toBeVisible();
}
