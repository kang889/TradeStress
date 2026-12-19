import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// Input: page, name | Action: write a full-page screenshot into TRADESTRESS_CAPTURE_DIR when set | Output: none
async function shot(page: Page, name: string) {
  const dir = process.env.TRADESTRESS_CAPTURE_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: resolve(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}

for (const [label, width, height] of [['desktop', 1440, 960], ['mobile', 390, 844]] as const) {
  test(`capture the four stages on the Golden A example (${label})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await shot(page, `${label}-1-configure`);
    await page.getByRole('button', { name: 'Run example' }).click();
    await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
    await shot(page, `${label}-2-compare`);
    await page.getByRole('button', { name: 'Investigate Immediate' }).click();
    await expect(page.getByRole('heading', { name: 'Investigate the result' })).toBeVisible();
    await shot(page, `${label}-3-investigate`);
    await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
    await page.getByLabel('Alternative strategy').selectOption('twap');
    await page.getByRole('button', { name: 'Run alternative' }).click();
    await expect(page.getByRole('heading', { name: 'Why the result changed' })).toBeVisible();
    await shot(page, `${label}-4-replay`);
    await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
    await shot(page, `${label}-5-replay-pending-change`);
  });
}
