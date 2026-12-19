import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Input: page | Action: run axe (WCAG 2 A/AA) over the current view and keep serious/critical issues | Output: violation ids
async function scan(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`);
}

for (const [name, width, height] of [['desktop', 1440, 960], ['mobile', 390, 844]] as const) {
  test(`four stages have no serious accessibility violations (${name})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    expect(await scan(page), 'Configure').toEqual([]);
    await page.getByRole('button', { name: 'Run example' }).click();
    await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
    expect(await scan(page), 'Compare').toEqual([]);
    await page.getByRole('button', { name: 'Investigate Immediate' }).click();
    await page.getByText('Recorded events').click();
    await page.getByText('Calculation inputs').click();
    expect(await scan(page), 'Investigate').toEqual([]);
    await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
    await page.getByRole('button', { name: 'Run alternative' }).click();
    await expect(page.getByRole('heading', { name: 'Why the result changed' })).toBeVisible();
    await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
    expect(await scan(page), 'Replay with pending choice').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (name === 'mobile') {
      await page.getByRole('button', { name: 'Run alternative' }).focus();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('region', { name: 'Deadline comparison table' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('region', { name: 'P&L contribution comparison table' })).toBeFocused();
    }
  });
}

test('the workflow is operable by keyboard with focus moved to each stage heading', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeFocused();
  await page.getByRole('button', { name: 'Investigate Immediate' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Investigate the result' })).toBeFocused();
  await page.getByRole('button', { name: /Execution price gap/ }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /Execution price gap/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Counterfactual replay' })).toBeFocused();
  // Visible focus indicator on the primary action.
  await page.getByRole('button', { name: 'Run alternative' }).focus();
  const outline = await page.getByRole('button', { name: 'Run alternative' }).evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});
