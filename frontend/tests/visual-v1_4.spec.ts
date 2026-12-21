import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import type { Comparison } from '../src/api/schema';
import { clock } from '../src/format';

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

for (const fixture of [true, false]) test(`v1.5 readability on ${fixture ? 'Golden A' : 'seed 42 liquidity crisis'}`, async ({ page }) => {
  await page.goto('/');
  if (!fixture) {
    await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('liquidity_crisis');
    await page.getByLabel('Simulation duration').selectOption('5');
    await page.getByLabel('Existing crude inventory (barrels)').fill('150000');
    await page.getByLabel('Target short futures (CL contracts)').fill('150');
    await page.getByText('Advanced inputs').click();
    await page.getByLabel('Tape seed').fill('42');
    await page.getByLabel('Initial price (ticks)').fill('8000');
    await page.getByLabel('Constant basis (ticks)').fill('0');
    await page.getByLabel('Fee per filled contract (cents)').fill('0');
  }
  const response = page.waitForResponse((res) => res.url().endsWith('/api/v1/runs'));
  await page.getByRole('button', { name: fixture ? 'Run example' : 'Run comparison' }).click();
  const comparison: Comparison = await (await response).json();
  expect(comparison.runs.map((run) => run.filled_contracts)).toEqual(fixture ? [8, 2, 1] : [5, 91, 150]);
  await expect(page.getByLabel('Simulation clock')).toHaveText(/Start\s*00:00\s*First decision\s*02:05\s*Deadline\s*05:00\s*Trading period\s*02:55/);
  const reference = page.getByRole('region', { name: 'No hedge — physical inventory only (reference)' });
  await expect(reference).toContainText(fixture ? '-$20,000.00' : '+$3,000.00');
  await expect(reference).toContainText(fixture ? '10,000 bbl exposed' : '150,000 bbl exposed');
  await expect(reference).toContainText('0 CL filled · 0% of target');
  await expect(reference.getByRole('button')).toHaveCount(0);

  const timeline = page.getByRole('region', { name: 'Strategy execution timeline' });
  await timeline.getByText('Exact execution records', { exact: true }).click();
  const rows = timeline.locator('tbody tr');
  const expected = comparison.runs.flatMap((run) => run.decisions.map((decision) => {
    const orders = run.events.filter((event) => event.kind === 'submit').filter((event) => event.decision_id === decision.decision_id);
    const expiries = run.events.filter((event) => event.kind === 'ioc_expire').filter((event) => event.decision_id === decision.decision_id);
    const fills = run.fills.filter((fill) => fill.decision_id === decision.decision_id);
    const submitted = orders.reduce((sum, event) => sum + event.requested_qty, 0);
    const filled = fills.reduce((sum, fill) => sum + fill.fill_qty, 0);
    const remainder = expiries.reduce((sum, event) => sum + event.unfilled_qty, 0);
    const outcome = !orders.length ? 'No order submitted · no bid' : !filled ? 'No fill' : remainder ? 'Partial fill' : 'Full fill';
    return [clock(decision.time_ns), decision.planned_qty, submitted, filled, remainder, outcome].map(String);
  }));
  await expect(rows).toHaveCount(expected.length);
  expect(await rows.evaluateAll((visibleRows) => visibleRows.map((row) => Array.from(row.children).slice(1, 7).map((cell) => cell.textContent)))).toEqual(expected);
  const markers = timeline.locator('.execution-track .execution-mark');
  await expect(markers).toHaveCount(expected.length);
  const classes = { 'Full fill': 'full', 'Partial fill': 'partial', 'No fill': 'unfilled', 'No order submitted · no bid': 'skipped' };
  expect(await markers.evaluateAll((marks) => marks.map((mark) => mark.classList[1]))).toEqual(
    expected.map((row) => classes[row[5] as keyof typeof classes]),
  );
  const positions = await markers.evaluateAll((marks) => marks.map((mark) => parseFloat((mark as HTMLElement).style.left)));
  comparison.runs.flatMap((run) => run.decisions.map((decision) => 100 * decision.time_ns / run.deadline_ns))
    .forEach((position, index) => expect(positions[index]).toBeCloseTo(position, 3));
  if (fixture) {
    await expect(rows.first()).toContainText('Partial fill');
    await expect(rows.first()).toContainText('2 contracts cancelled');
    await expect(rows.filter({ hasText: 'No order submitted · no bid' }).first()).toBeVisible();
  }

  if (!fixture) await page.getByRole('button', { name: 'TWAP-style', exact: true }).click();
  await page.getByRole('button', { name: fixture ? 'Investigate Immediate' : 'Investigate TWAP-style' }).click();
  const prices = page.getByRole('region', { name: 'Execution price breakdown' });
  await expect(prices.locator('.execution-prices dd')).toHaveText(fixture
    ? ['$80.00', '$80.0000', '$79.9000', '$78.00'] : ['$79.84', '$79.8902', '$79.8575', '$79.86']);
  await expect(prices).toContainText(fixture ? '-$800.00' : '-$2,980.00');
  await expect(prices).toContainText(fixture ? '+$15,200.00' : '-$230.00');
  await expect(prices).toContainText(fixture ? '-$4,800.00' : '+$2,770.00');
  if (!fixture) {
    await expect(prices).toContainText('+$4,570.00');
    const amounts = new Map(comparison.runs[1].attribution.map((row) => [row.id, row.signed_cents]));
    expect(Object.fromEntries(amounts)).toEqual({ planned_exposure_pnl: 0, incomplete_hedge_pnl: 118000, timing_pnl: 457000,
      execution_price_pnl: -298000, fee_pnl: 0, basis_pnl: 0 });
    expect([...amounts.values()].reduce((sum, value) => sum + value, 0)).toBe(277000);
    await expect(page.locator('.contributions button strong')).toHaveText(['$0.00No effect', '+$1,180.00Gain', '+$4,570.00Gain', '-$2,980.00Loss', '$0.00No effect', '$0.00No effect']);
    await expect(page.locator('.contribution-total')).toContainText('+$2,770.00');
    expect(comparison.runs[2]).toMatchObject({ physical_pnl_cents: 300000, short_futures_pnl_cents: 13000, net_pnl_cents: 313000 });
    expect(Object.fromEntries(comparison.runs[2].attribution.map((row) => [row.id, row.signed_cents]))).toMatchObject({
      timing_pnl: 627000, execution_price_pnl: -314000,
    });

    const late = comparison.runs[1].eligible_checkpoints.find((point) => point.prior_filled_contracts > 0)!;
    await page.getByLabel('Decision to replace').selectOption(late.checkpoint_id);
    await fork(page, 'liquidity_aware');
    await expect(page.getByLabel('Simulation clock')).toContainText('First decision02:05');
    await expect(page.getByText(`Same market tape and history to ${clock(late.time_ns)} verified`)).toBeVisible();
    await expect(page.getByLabel('Selected time')).toHaveAttribute('aria-valuetext', clock(late.time_ns));
    await page.getByLabel('Alternative strategy').selectOption('immediate');
    await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware (last run)' })).toBeVisible();
    await expect(page.getByText('Alternative · Liquidity-aware (dashed)', { exact: true })).toBeVisible();
  }
});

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
  const reset = page.locator('.market-replay').getByRole('button', { name: 'Reset zoom', exact: true });
  await expect(reset).toHaveAccessibleDescription('Show full simulation');
  await reset.click();
  await expect(compareRange).toHaveText('Visible 00:00–05:00 of 00:00–05:00');

  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await fork(page, 'twap');
  const replayRange = range(page, 'section:has(#sync-heading)');
  await expect(replayRange).toHaveText('Visible 00:00–05:00 of 00:00–05:00');
  await expect(page.getByLabel('Simulation clock')).toContainText('02:05');
  await expect(page.getByText('Alternative · TWAP-style (dashed)', { exact: true })).toBeVisible();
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
  await page.getByLabel('Simulation duration').selectOption('5');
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
  await expect(page.getByRole('region', { name: 'Execution price breakdown' }).locator('.execution-prices dd')).toHaveText([/^\$\d+\.\d{2}$/, 'N/A', 'N/A', /^\$\d+\.\d{2}$/]);
  await expect(page.getByRole('region', { name: 'Fill prices' })).toHaveCount(0);
  await expect(page.getByLabel('Finding').locator('.equation li')).toHaveText(['$0.00']);
  // Finding precedes the book and stays within the viewport width.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await shot(page, 'learner-no-fill-mobile');

  // Positive incomplete hedge: upward shock, seed 31, 25,000 bbl, 25 CL.
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/');
  await page.getByLabel('Simulation duration').selectOption('5');
  await page.getByLabel('Shock direction').selectOption('up');
  await page.getByLabel('Existing crude inventory (barrels)').fill('25000');
  await page.getByLabel('Target short futures (CL contracts)').fill('25');
  await page.getByText('Advanced inputs').click();
  await page.getByLabel('Tape seed').fill('31');
  await page.getByLabel('Constant basis (ticks)').fill('17');
  await page.getByLabel('Fee per filled contract (cents)').fill('123');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await expect(page.getByLabel('Finding').locator('figure.quantity').first()).toContainText('72% filled');
  await expect(page.getByLabel('Finding').locator('.equation li').first()).toContainText('7 unfilled CL × 1,000 bbl/CL = 7,000 unhedged target barrels');
  await expect(page.getByLabel('Finding')).toContainText('yet those barrels stayed exposed');
  const breakdown = page.getByRole('region', { name: 'Execution price breakdown' });
  await expect(breakdown).toContainText('fees -$22.14');
  await expect(breakdown).toContainText('Fee $1.23 per filled CL');
  await expect(page.getByRole('button', { name: /Basis/ })).toContainText('$0.00');

  // Under-hedge: 150,000 bbl with a 100 CL target leaves planned exposure outside the target.
  await page.goto('/');
  await page.getByLabel('Simulation duration').selectOption('5');
  await page.getByLabel('Existing crude inventory (barrels)').fill('150000');
  await page.getByLabel('Target short futures (CL contracts)').fill('100');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: /Planned exposure/ }).click();
  await expect(page.getByLabel('Finding').locator('figure.quantity')).toContainText('66.7% in target');
  await expect(page.getByLabel('Finding').locator('.equation li').first()).toHaveText('150,000 bbl inventory − 100 CL × 1,000 bbl/CL = 50,000 bbl outside the target');
  await shot(page, 'trader-under-hedge-planned');
});
