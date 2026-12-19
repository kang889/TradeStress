import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// BUILD.md §9.7 checks against the real engine and API.
async function shot(page: Page, name: string) {
  const dir = process.env.TRADESTRESS_CAPTURE_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: resolve(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}
async function example(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
}
async function fork(page: Page, policy: string) {
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative strategy').selectOption(policy);
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Why the result changed' })).toBeVisible();
}
const range = (page: Page, scope: string) => page.locator(`${scope} .chart-range`);

test('Golden A Investigate shows quantities, completion, worked equations and the matching book', async ({ page }) => {
  await example(page);
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  const finding = page.getByLabel('Finding');
  const bars = finding.locator('figure.quantity');
  await expect(bars).toHaveCount(2);
  await expect(bars.nth(0)).toContainText('80% filled');
  await expect(bars.nth(0)).toContainText('Full hedge: target 10 CL → executed 8 CL → unfilled 2 CL.');
  await expect(bars.nth(1)).toContainText('80% filled');
  await expect(bars.nth(1)).toContainText('Child order at 02:05: requested 10 CL with 8 CL bid visible → filled 8 CL → 2 CL IOC remainder expired.');
  expect(await bars.nth(0).locator('.quantity-bar i').evaluate((el) => el.style.width)).toBe('80%');
  const equation = finding.locator('.equation li');
  await expect(equation).toHaveText([
    '2 unfilled CL × 1,000 bbl/CL = 2,000 unhedged target barrels',
    '2,000 bbl × -$2.00/bbl ($78.00 deadline − $80.00 decision) = -$4,000.00',
  ]);
  const book = page.getByRole('region', { name: 'Pre-decision book' });
  await expect(book).toContainText('02:05');
  await expect(book.locator('tbody tr').first()).toContainText('8');
  await expect(book.locator('tbody tr').first()).toContainText('$79.90');
  // Book sits beside the finding on desktop.
  const [f, b] = [await finding.boundingBox(), await book.boundingBox()];
  expect(b!.x).toBeGreaterThan(f!.x + f!.width - 1);
  expect(Math.abs(b!.y - f!.y)).toBeLessThan(40);
  // Rewind follows the evidence; raw records stay in details.
  expect(await page.evaluate(() => document.querySelector('.finding-grid')!.getBoundingClientRect().bottom
    <= document.querySelector('.rewind-box')!.getBoundingClientRect().top)).toBe(true);
  await page.getByText('What is IOC (immediate-or-cancel)?').click();
  await expect(page.getByText(/not futures contract expiry/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Source: CME order definitions/ })).toHaveAttribute('href', /cmegroup\.com/);
  await shot(page, 'golden-investigate-incomplete');

  await page.getByRole('button', { name: /Execution price gap/ }).click();
  const prices = page.getByRole('region', { name: 'Fill prices' });
  await expect(prices.locator('tbody tr')).toHaveCount(1);
  await expect(prices.locator('tbody tr')).toHaveText(/02:05\s*8\s*\$80\.00\s*\$79\.90\s*-\$0\.10/);
  await expect(equation).toHaveText(['8 CL × 1,000 bbl × -$0.10/bbl = -$800.00']);
  await shot(page, 'golden-investigate-execution');

  await page.getByRole('button', { name: /Timing/ }).click();
  await expect(prices.locator('tbody tr')).toHaveText(/02:05\s*8\s*\$80\.00\s*\$80\.00\s*\$0\.00/);
  await page.getByRole('button', { name: /Planned exposure/ }).click();
  await expect(finding.locator('figure.quantity')).toContainText('100% in target');
  await expect(equation).toHaveText(['10,000 bbl inventory − 10 CL × 1,000 bbl/CL = 0 bbl outside the target', '0 bbl × -$2.00/bbl = $0.00']);
  await page.getByRole('button', { name: /Fees/ }).click();
  await expect(equation).toHaveText(['−(8 CL × $0.00) = $0.00']);
  await page.getByRole('button', { name: /Basis/ }).click();
  await expect(equation).toHaveText(['10,000 bbl × ($0.00/bbl − $0.00/bbl) basis change = $0.00']);
  await page.getByText('What is Basis risk?').click();
  await expect(page.getByText(/not evidence that real basis risk is zero/)).toBeVisible();
});

for (const [label, width, height] of [['desktop', 1440, 960], ['mobile', 390, 844]] as const) test(`Golden A Replay shows aligned outcome, completion bars and the exact signed waterfall before the charts (${label})`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await example(page);
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await fork(page, 'twap');
  const compare = page.locator('.branch-compare');
  await expect(compare.locator('.delta-tile').nth(0)).toContainText('-$11,400.00');
  await expect(compare.locator('.delta-tile').nth(0)).toContainText('Lower for the alternative');
  await expect(compare.locator('.delta-tile').nth(1)).toContainText('+6,000 bbl');
  await expect(compare.locator('.delta-tile').nth(1)).toContainText('More barrels exposed');
  const hedge = page.getByRole('row', { name: /Hedge completed/ });
  await expect(hedge).toContainText('8 / 10 CL · 80%');
  await expect(hedge).toContainText('2 / 10 CL · 20%');
  await expect(hedge).toContainText('-6 CL');
  // Nothing in the 390 px deadline table is hidden behind horizontal scrolling.
  if (width <= 390) {
    expect(await page.getByRole('region', { name: 'Deadline comparison table' }).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await expect(page.getByText(/worse in this run; one scenario is not a general ranking/)).toBeVisible();

  const steps = page.getByRole('list', { name: 'Signed contribution waterfall' }).locator('li');
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toContainText('Incomplete hedge');
  await expect(steps.nth(0)).toContainText('-$12,000.00 (larger loss)');
  await expect(steps.nth(0)).toContainText('running total -$12,000.00');
  await expect(steps.nth(1)).toContainText('Execution price gap');
  await expect(steps.nth(1)).toContainText('+$600.00 (smaller loss)');
  await expect(steps.nth(1)).toContainText('running total -$11,400.00');
  await expect(steps.nth(2)).toContainText('Net change');
  await expect(steps.nth(2)).toContainText('-$11,400.00');
  await expect(page.getByText('No change ($0.00): planned exposure, timing, fees, basis.')).toBeVisible();
  // Common scale -$12,000…$0: bars start at their running endpoints; the total is anchored at zero.
  const geometry = await steps.locator('.wf-track i').evaluateAll((bars) => bars.map((bar) => [(bar as HTMLElement).style.left, (bar as HTMLElement).style.width]));
  expect(geometry).toEqual([['0%', '100%'], ['0%', '5%'], ['5%', '95%']]);
  expect(await steps.first().locator('.wf-zero').evaluate((el) => (el as HTMLElement).style.left)).toBe('100%');
  await expect(page.getByText('The six changes sum exactly to -$11,400.00.')).toBeVisible();
  expect(await page.evaluate(() => document.querySelector('.waterfall')!.getBoundingClientRect().top
    < document.querySelector('#sync-heading')!.getBoundingClientRect().top)).toBe(true);
  // Full six-row table is reachable on demand.
  await expect(page.getByRole('region', { name: 'P&L contribution comparison table' })).toBeHidden();
  await page.getByText('All six components: original, alternative and change').click();
  await expect(page.getByRole('region', { name: 'P&L contribution comparison table' }).locator('tbody tr')).toHaveCount(7);
  await shot(page, `golden-replay-${label}`);
});

test('timeline fits the full window, survives resize and seeking, and refits on demand or a new branch', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await example(page);
  const compareRange = range(page, '.market-replay');
  await expect(compareRange).toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  // Deliberate zoom survives seeking and playback; Fit restores the full window.
  await page.locator('.market-replay .chart').hover();
  await page.mouse.wheel(0, -600);
  await expect(compareRange).not.toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  const zoomed = await compareRange.textContent();
  await page.getByLabel('Elapsed simulation time').fill('200');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(compareRange).toHaveText(zoomed!);
  await page.locator('.market-replay').getByRole('button', { name: 'Fit full timeline' }).click();
  await expect(compareRange).toHaveText('Visible 00:00–05:00 of 00:00–05:00');

  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await fork(page, 'twap');
  const replayRange = range(page, 'section:has(#sync-heading)');
  await expect(replayRange).toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  for (const width of [1600, 390, 320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(replayRange, `after resize to ${width}px`).toHaveText('Visible 00:00–05:00 of 00:00–05:00');
    const plot = await page.locator('.chart-branch').boundingBox();
    expect(plot!.width).toBeGreaterThan(width * 0.6);
    // No blank leading bars: the fitted logical range starts at bar 0 (within half a bar).
    await expect.poll(async () => Number(await page.locator('.chart-branch').getAttribute('data-logical-from')), `logical start at ${width}px`).toBeGreaterThan(-1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('.chart-branch').hover();
  await page.mouse.wheel(0, -600);
  await expect(replayRange).not.toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  await page.getByLabel(/Selected time/).fill('100');
  await expect(replayRange).not.toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  // A new evaluated branch refits.
  await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware' })).toBeVisible();
  await expect(replayRange).toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  await expect(page.getByRole('link', { name: 'TradingView', exact: true })).toBeVisible();
  await shot(page, 'timeline-after-branch');
});

test('generated no-fill, positive and under-hedge cases keep honest visuals', async ({ page }) => {
  // No fill: liquidity crisis, seed 28, 3,000 bbl, 1 CL.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('liquidity_crisis');
  await page.getByLabel('Execution window').selectOption('5');
  await page.getByLabel('Existing crude inventory (barrels)').fill('3000');
  await page.getByLabel('Target short futures (CL contracts)').fill('1');
  await page.getByText('Advanced inputs').click();
  await page.getByLabel('Tape seed').fill('28');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  const bars = page.getByLabel('Finding').locator('figure.quantity');
  await expect(bars.nth(0)).toContainText('0% filled');
  await expect(bars.nth(1)).toContainText('requested 1 CL with 0 CL bid visible → filled 0 CL');
  await page.getByRole('button', { name: /Execution price gap/ }).click();
  await expect(page.getByRole('region', { name: 'Fill prices' })).toHaveCount(0);
  await expect(page.getByLabel('Finding').locator('.equation li')).toHaveText(['$0.00']);
  // Finding precedes the book and stays within the viewport width.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await shot(page, 'learner-no-fill-mobile');

  // Positive incomplete hedge: upward shock, seed 31, 25,000 bbl, 25 CL.
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/');
  await page.getByLabel('Execution window').selectOption('5');
  await page.getByLabel('Shock direction').selectOption('up');
  await page.getByLabel('Existing crude inventory (barrels)').fill('25000');
  await page.getByLabel('Target short futures (CL contracts)').fill('25');
  await page.getByText('Advanced inputs').click();
  await page.getByLabel('Tape seed').fill('31');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await expect(page.getByLabel('Finding').locator('figure.quantity').first()).toContainText('72% filled');
  await expect(page.getByLabel('Finding').locator('.equation li').first()).toContainText('7 unfilled CL × 1,000 bbl/CL = 7,000 unhedged target barrels');
  await expect(page.getByLabel('Finding')).toContainText('yet those barrels stayed exposed');

  // Under-hedge: 150,000 bbl with a 100 CL target leaves planned exposure outside the target.
  await page.goto('/');
  await page.getByLabel('Execution window').selectOption('5');
  await page.getByLabel('Existing crude inventory (barrels)').fill('150000');
  await page.getByLabel('Target short futures (CL contracts)').fill('100');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: /Planned exposure/ }).click();
  await expect(page.getByLabel('Finding').locator('figure.quantity')).toContainText('66.7% in target');
  await expect(page.getByLabel('Finding').locator('.equation li').first()).toHaveText('150,000 bbl inventory − 100 CL × 1,000 bbl/CL = 50,000 bbl outside the target');
  await shot(page, 'trader-under-hedge-planned');
});
