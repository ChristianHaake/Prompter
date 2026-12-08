import { expect, type Page } from '@playwright/test';

export async function reloadEditor(page: Page) {
  await page.reload({ waitUntil: 'commit' });
  await expect(page.locator('#project-text')).toBeVisible();
}
