import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Input: page | Action: run axe (WCAG 2 A/AA) over the current view and keep serious/critical issues | Output: violation ids
async function scan(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`);
}

for (const [name, width, height] of [['desktop', 1440, 960], ['mobile', 390, 844], ['narrow probe', 320, 700]] as const) {
  test(`four stages have no serious accessibility violations (${name})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    expect(await scan(page), 'Configure').toEqual([]);
    await page.getByRole('button', { name: 'OPEC+ production cuts — 2 April 2023' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'EIA daily futures prices' })).toBeVisible();
    expect(await scan(page), 'Configure with historical context').toEqual([]);
    await page.getByRole('button', { name: 'Run example' }).click();
    await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
    const records = page.getByText('Exact execution records', { exact: true });
    await records.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('region', { name: 'Execution records table' })).toBeFocused();
    expect(await scan(page), 'Compare').toEqual([]);
    await page.getByRole('button', { name: 'Investigate Immediate' }).click();
    await page.getByText('Recorded events').click();
    await page.getByText('Calculation inputs').click();
    await page.getByText('What is Incomplete hedge?').click();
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
      await expect(page.getByRole('button', { name: 'Compare all alternatives' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('region', { name: 'Deadline comparison table' })).toBeFocused();
      // The six-row table sits in a details disclosure after the waterfall; open it, then Tab reaches its scroll region.
      await page.getByText('All six components: original, alternative and change').click();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('region', { name: 'P&L contribution comparison table' })).toBeFocused();
    } else {
      await page.getByText('All six components: original, alternative and change').click();
    }
    await page.getByText('What is IOC (immediate-or-cancel)?').click();
    expect(await scan(page), 'Replay with table and definition open').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await page.getByRole('button', { name: 'Compare all alternatives' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Both alternatives share verified market tape and history to 02:05.')).toBeVisible();
    const allPolicies = page.getByRole('region', { name: 'All-policy comparison table' });
    await allPolicies.focus();
    await page.keyboard.press('Tab');
    await expect(allPolicies.getByRole('button', { name: 'Inspecting TWAP-style' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(allPolicies.getByRole('button', { name: 'Inspect Liquidity-aware' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware' })).toBeVisible();
    expect(await scan(page), 'All-policy Replay').toEqual([]);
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
