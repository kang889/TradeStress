import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Input: page, tags | Action: run axe over the current DOM and keep serious/critical issues | Output: violation list
async function scan(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  return result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
}

test('configure, compare and investigate stages have no serious accessibility violations', async ({ page }) => {
  await page.goto('/');
  expect(await scan(page), 'Configure stage').toEqual([]);

  await page.getByRole('button', { name: 'Run golden fixture' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  expect(await scan(page), 'Compare stage').toEqual([]);

  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await expect(page.getByRole('heading', { name: 'Investigate the result' })).toBeVisible();
  expect(await scan(page), 'Investigate stage').toEqual([]);

  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative policy').selectOption('twap');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Branch comparison' })).toBeVisible();
  expect(await scan(page), 'Replay stage').toEqual([]);
});
