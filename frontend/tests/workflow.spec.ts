import { expect, test, type Page } from '@playwright/test';

// Input: page | Action: collect uncaught page errors and console errors | Output: live error list
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}
// Input: two locators | Action: compare their vertical document positions | Output: true when a is above b
async function above(page: Page, a: string, b: string) {
  return page.evaluate(([x, y]) => {
    const first = document.querySelector(x)!.getBoundingClientRect().top;
    const second = document.querySelector(y)!.getBoundingClientRect().top;
    return first < second;
  }, [a, b]);
}

test('real engine evidence leads to a same-tape decision fork', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Compare', exact: true })).toHaveAttribute('aria-current', 'step');
  const metrics = page.getByRole('group', { name: 'Immediate final metrics at deadline' });
  await expect(metrics).toContainText('-$4,800.00');
  await expect(metrics).toContainText('8 / 10 CL');
  await expect(metrics).toContainText('80%');
  await expect(page.getByText('Physical inventory -$20,000.00 + short futures +$15,200.00 = net -$4,800.00.')).toBeVisible();
  // Summary, table and Investigate action come before the market chart (§9.3).
  expect(await above(page, '.next-action', '.market-replay')).toBe(true);
  expect(await page.locator('.diagnosis-grid').count()).toBe(0);
  // Selected-time state: pinned before the decision by default, after the fill once scrubbed.
  const state = page.getByLabel('Replay state at 02:05');
  await expect(state).toContainText('before the order decision');
  await expect(state).toContainText('0 / 10 CL');
  await expect(page.getByRole('region', { name: 'Order book' })).toContainText('$79.90');
  await page.getByLabel('Elapsed simulation time').fill('126');
  await expect(page.getByLabel('Replay state at 02:06')).toContainText('8 / 10 CL');
  await expect(page.getByLabel('Replay state at 02:06')).toContainText('-$800.00');
  await expect(page.getByRole('region', { name: 'Order book' })).toContainText('an order may have consumed bids');
  await expect(metrics).toContainText('-$4,800.00');
  await expect(page.getByRole('link', { name: 'TradingView', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await expect(page.getByRole('heading', { name: 'Investigate the result' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Investigate', exact: true })).toHaveAttribute('aria-current', 'step');
  // Most material contribution is the default and its finding links cause, execution and money.
  await expect(page.getByRole('button', { name: /Incomplete hedge/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Largest component')).toBeVisible();
  const finding = page.getByLabel('Finding');
  await expect(finding).toContainText('2 contracts of IOC remainder expired after the visible bids were exhausted.');
  await expect(finding).toContainText('target 10 CL → executed 8 CL → unfilled 2 CL');
  await expect(finding).toContainText('requested 10 CL with 8 CL bid visible → filled 8 CL → 2 CL IOC remainder expired');
  await expect(finding).toContainText('2 unfilled CL × 1,000 bbl/CL = 2,000 unhedged target barrels');
  await expect(finding).toContainText('2,000 bbl × -$2.00/bbl ($78.00 deadline − $80.00 decision) = -$4,000.00');
  const book = page.getByRole('region', { name: 'Pre-decision book' });
  await expect(book).toContainText('Immediately before');
  await expect(book).toContainText('$79.90');
  await expect(book).toContainText('02:05');
  await expect(page.locator('.contribution')).toHaveCount(6);
  await expect(page.getByText('Reconciled net P&L')).toBeVisible();

  await page.getByRole('button', { name: /Execution price gap/ }).click();
  await expect(finding).toContainText('8 CL × 1,000 bbl × -$0.10/bbl = -$800.00');
  await page.getByText('Recorded events').click();
  await page.getByRole('button', { name: 'Fill', exact: true }).click();
  await expect(page.locator('tr.selected')).toContainText('fill-');
  await page.getByText('Calculation inputs').click();
  await expect(page.getByText('fill price − child arrival mark')).toBeVisible();

  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await expect(page.getByRole('heading', { name: 'Counterfactual replay' })).toBeVisible();
  await page.getByLabel('Alternative strategy').selectOption('twap');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Original vs alternative at deadline' })).toBeVisible();
  await expect(page.getByText('Same market tape and history to 02:05 verified')).toBeVisible();
  await expect(page.getByText('TWAP-style produced $11,400.00 lower net marked P&L and 6,000 more residual barrels')).toBeVisible();
  const why = page.getByRole('region', { name: 'Why the result changed' });
  await expect(why).toContainText('Incomplete hedge -$12,000.00 (larger loss) and execution price gap +$600.00 (smaller loss) sum to the -$11,400.00 net change');
  await expect(why).toContainText('The six changes sum exactly to -$11,400.00.');
  await expect(why).toContainText('the original executed 8 contracts in 1 fill event; the alternative executed 2 contracts in 1 fill event');
  // Comparison and delta explanation precede the synchronized charts (§9.5).
  expect(await above(page, '#why-heading', '#sync-heading')).toBe(true);

  // A changed but unrun choice is labelled pending; the old result keeps its own label.
  await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
  await expect(page.getByText('Liquidity-aware has not been run yet. The results below are for the last run, TWAP-style.')).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Alternative · TWAP-style (last run)' })).toBeVisible();

  await page.getByRole('button', { name: 'Back to investigation' }).click();
  await expect(page.getByRole('heading', { name: 'Investigate the result' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Incomplete hedge/ })).toHaveAttribute('aria-pressed', 'true');
  // Returning to Replay keeps the evaluated branch and the pending choice.
  await page.getByRole('button', { name: 'Replay', exact: true }).click();
  await expect(page.getByLabel('Alternative strategy')).toHaveValue('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware' })).toBeVisible();
  await expect(page.getByText('has not been run yet')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('responsive setup permits a generated positive scenario and visible seek feedback', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByLabel('Simulation duration').selectOption('5');
  await page.getByLabel('Shock direction').selectOption('up');
  await page.getByLabel('Existing crude inventory (barrels)').fill('120000');
  await page.getByLabel('Target short futures (CL contracts)').fill('100');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Immediate final metrics at deadline' })).toContainText('+');
  await page.getByRole('button', { name: 'Skip to deadline' }).click();
  await expect(page.getByText('At deadline · 05:00')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('configure converts dollar shocks exactly and rejects extra precision', async ({ page }) => {
  await page.goto('/');
  const shock = page.getByLabel('Shock size (USD per barrel)');
  await expect(shock).toHaveValue('2.00');
  await expect(page.getByText('200 ticks of $0.01 per barrel')).toBeVisible();
  await shock.fill('2.005');
  await expect(shock).toHaveValue('2.005');
  await expect(shock).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('at most two decimal places')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run comparison' })).toBeDisabled();
  await shock.fill('25');
  await expect(page.getByText('Enter between $0.01 and $20.00 per barrel.')).toBeVisible();
  await shock.fill('1.5');
  await expect(page.getByText('150 ticks of $0.01 per barrel')).toBeVisible();
  await expect(page.getByText(/hypothetical price jump/)).toBeVisible();
  await page.getByLabel('Simulation duration').selectOption('5');
  const sent = page.waitForRequest('**/api/v1/runs');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  expect((await sent).postDataJSON().shock_size_ticks).toBe(150);
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  // Configure keeps the edited draft; the example still runs its own fixture.
  await page.getByRole('button', { name: 'Configure', exact: true }).click();
  await expect(page.getByLabel('Shock size (USD per barrel)')).toHaveValue('1.50');
  const example = page.waitForRequest('**/api/v1/runs');
  await page.getByRole('button', { name: 'Run example' }).click();
  expect((await example).postDataJSON()).toEqual({ fixture: 'golden_a' });
});

test('stage navigation preserves strategy, contribution, evidence and cursor', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).click();
  await page.getByRole('button', { name: 'TWAP-style', exact: true }).click();
  await expect(page.getByRole('group', { name: 'TWAP-style final metrics at deadline' })).toContainText('2 / 10 CL');
  await page.getByRole('button', { name: 'Investigate TWAP-style' }).click();
  await expect(page.getByText('TWAP-style ended at -$16,200.00 net marked P&L at the 05:00 deadline, with 2 of 10 CL filled.')).toBeVisible();
  await page.getByRole('button', { name: /Execution price gap/ }).click();
  await page.getByText('Recorded events').click();
  await page.getByRole('button', { name: 'Fill', exact: true }).first().click();
  await page.getByRole('button', { name: 'Open the selected time in market replay' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Market replay: TWAP-style at selected time' })).toBeVisible();
  const cursor = await page.getByLabel('Elapsed simulation time').inputValue();
  expect(Number(cursor)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Investigate', exact: true }).click();
  await expect(page.getByRole('button', { name: /Execution price gap/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page.getByLabel('Elapsed simulation time')).toHaveValue(cursor);
  await expect(page.getByRole('button', { name: 'TWAP-style', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('a failed branch request shows an error and can be retried', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.route('**/api/v1/branches', (route) => route.fulfill({
    status: 409, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'stale_checkpoint', message: 'The checkpoint does not match the original simulation.', fields: [] } }),
  }), { times: 1 });
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('alert')).toContainText('The checkpoint does not match the original simulation.');
  await expect(page.getByRole('heading', { name: 'Original vs alternative at deadline' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: 'Original vs alternative at deadline' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
