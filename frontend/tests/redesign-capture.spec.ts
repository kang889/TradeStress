import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// Input: page, name | Action: write a full-page screenshot into the capture dir | Output: none
async function shot(page: Page, name: string) {
  const dir = process.env.TRADESTRESS_CAPTURE_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: resolve(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}

test('capture the four redesigned stages on golden fixture A', async ({ page }) => {
  await page.goto('/');
  await shot(page, '01-configure');
  await page.getByRole('button', { name: 'Run golden fixture' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await shot(page, '02-compare');
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await expect(page.getByRole('heading', { name: 'Investigate the result' })).toBeVisible();
  await shot(page, '03-investigate');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative policy').selectOption('twap');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Branch comparison' })).toBeVisible();
  await shot(page, '04-replay');
});

test('capture the compare stage on a 390px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Run golden fixture' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await shot(page, '05-compare-mobile');
});
