import { expect, test, type Page } from '@playwright/test';
import type { BranchRequest, BranchResult, Comparison } from '../src/api/schema';
import { clock, number, percent, signed } from '../src/format';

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

test('historical presets submit the exact mapped inputs and keep each run’s sources', async ({ page, request }) => {
  await page.goto('/');
  const radios = page.getByRole('group', { name: 'Scenario presets' });
  await expect(radios.getByRole('radio')).toHaveCount(4);
  await expect(radios.getByRole('radio', { name: 'Custom simulation' })).toBeChecked();
  await expect(page.getByRole('heading', { name: 'EIA inventory release context' })).toBeVisible();
  const scenario = page.getByRole('combobox', { name: 'Scenario', exact: true });
  await expect(scenario.getByRole('option')).toHaveText(['Normal', 'Inventory shock', 'Liquidity crisis']);
  await page.getByLabel('Simulation duration').selectOption('5');
  await page.getByLabel('Existing crude inventory').fill('150000');
  await page.getByLabel('Target short futures').fill('100');
  await page.getByText('Advanced inputs').click();
  await page.getByLabel('Tape seed').fill('28');
  await page.getByLabel('Constant basis').fill('10');
  await page.getByLabel('Fee per filled contract').fill('25');
  const cases = [
    { label: 'OPEC+ production cuts', eventDate: '2 April 2023', before: '31 March 2023 $75.67', after: '3 April 2023 $80.42',
      move: '+$4.75', start: 7567, direction: 'up', ticks: 475, link: 'OPEC announcement',
      href: 'https://www.opec.org/pr-detail/63-03-apr-2023.html' },
    { label: 'US oil reserve release', eventDate: '31 March 2022', before: '30 March 2022 $107.82', after: '31 March 2022 $100.28',
      move: '-$7.54', start: 10782, direction: 'down', ticks: 754, link: 'US Department of Energy statement',
      href: 'https://www.energy.gov/articles/statement-us-secretary-energy-jennifer-m-granholm-president-bidens-historic-response' },
    { label: 'Banking sector turmoil', eventDate: '14 March 2023', before: '13 March 2023 $74.80', after: '14 March 2023 $71.33',
      move: '-$3.47', start: 7480, direction: 'down', ticks: 347, link: 'IEA Oil Market Report',
      href: 'https://www.iea.org/reports/oil-market-report-april-2023' },
  ];
  const priceSource = page.getByRole('link', { name: 'EIA daily futures prices' });
  const summary = page.locator('summary').filter({ hasText: 'Historically informed simulation' });
  for (const entry of cases) {
    const radio = radios.getByRole('radio', { name: `${entry.label} ${entry.eventDate} · ${entry.move}/bbl`, exact: true });
    await radio.check();
    await expect(radio).toBeChecked();
    const evidence = page.getByRole('region', { name: 'Historically informed simulation' });
    for (const fact of [entry.label, entry.eventDate, entry.before, entry.after, `${entry.move}/bbl`]) {
      await expect(evidence).toContainText(fact);
    }
    await expect(evidence.getByRole('link', { name: entry.link })).toHaveAttribute('href', entry.href);
    await expect(priceSource).toHaveAttribute('href', 'https://www.eia.gov/dnav/pet/hist/rclc1d.htm');
    await expect(page.getByRole('heading', { name: 'WTI Crude Oil futures' })).toBeVisible();
    if (entry === cases[0]) await expect(page.getByRole('button', { name: 'Compare', exact: true })).toBeDisabled();
    const response = page.waitForResponse('**/api/v1/runs');
    await page.getByRole('button', { name: 'Run comparison' }).click();
    const actual = await response;
    expect(actual.ok()).toBe(true);
    const config = {
      schema_version: 1, scenario: 'inventory_shock', initial_price_ticks: entry.start, shock_size_ticks: entry.ticks,
      shock_direction: entry.direction, duration_minutes: 5, seed: 28, inventory_barrels: 150000, hedge_contracts: 100,
      basis_ticks: 10, fee_per_contract_cents: 25,
    };
    expect(actual.request().postDataJSON()).toEqual(config);
    const comparison: Comparison = await actual.json();
    expect(comparison.scenario_config).toEqual(config);
    expect(comparison.runs.every((run) => run.reconciliation_ok)).toBe(true);
    const observedClose = entry.start + (entry.direction === 'up' ? entry.ticks : -entry.ticks);
    expect(comparison.runs[0].terminal_mark_ticks).not.toBe(observedClose);
    if (entry === cases[0]) {
      const repeat = await request.post('/api/v1/runs', { data: config });
      expect(await repeat.json()).toEqual(comparison);
    }
    await expect(summary).toContainText(entry.label);
    await summary.click();
    await expect(priceSource).toBeVisible();
    await expect(page.getByRole('link', { name: entry.link })).toHaveAttribute('href', entry.href);
    if (entry !== cases.at(-1)) await page.getByRole('button', { name: 'Configure', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await expect(summary).toContainText('Banking sector turmoil');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await expect(summary).toContainText('Banking sector turmoil');
  await summary.click();
  await expect(priceSource).toBeVisible();
  await expect(page.getByRole('link', { name: 'IEA Oil Market Report' })).toBeVisible();
  await expect(page.getByRole('link', { name: '14 March market session report' })).toBeVisible();
  await expect(page.getByText('Synthetic market — hypothetical execution', { exact: true })).toBeVisible();
});

test('historical presets keep manual edits, clear diverged identity and leave Golden A independent', async ({ page }) => {
  await page.goto('/');
  const preset = page.getByRole('radio', { name: /OPEC\+ production cuts/ });
  const custom = page.getByRole('radio', { name: 'Custom simulation' });
  const context = page.getByRole('region', { name: 'Historically informed simulation' });
  const shock = page.getByLabel('Shock size (USD per barrel)');
  const direction = page.getByLabel('Shock direction');
  await preset.check();
  await page.getByLabel('Simulation duration').selectOption('5');
  await expect(preset).toBeChecked();
  await custom.check();
  await expect(shock).toHaveValue('4.75');
  await expect(direction).toHaveValue('up');
  await expect(context).toHaveCount(0);
  await preset.check();
  await direction.selectOption('down');
  await expect(custom).toBeChecked();
  await direction.selectOption('up');
  await expect(custom).toBeChecked();
  await preset.check();
  await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('normal');
  await expect(custom).toBeChecked();
  await preset.check();
  await page.getByText('Advanced inputs').click();
  const initial = page.getByLabel('Initial price (ticks)');
  await expect(initial).toHaveValue('7567');
  await initial.fill('7568');
  await expect(custom).toBeChecked();
  await preset.check();
  await shock.fill('4.755');
  await expect(custom).toBeChecked();
  await expect(page.getByRole('button', { name: 'Run comparison' })).toBeDisabled();
  await shock.fill('4.75');
  await expect(custom).toBeChecked();
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByText(/Historically informed simulation/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Configure', exact: true }).click();
  await expect(custom).toBeChecked();
  await preset.check();
  const fixture = page.waitForRequest('**/api/v1/runs');
  await page.getByRole('button', { name: 'Run example' }).click();
  expect((await fixture).postDataJSON()).toEqual({ fixture: 'golden_a' });
  await expect(page.getByRole('group', { name: 'Immediate final metrics at deadline' })).toContainText('-$4,800.00');
  await expect(page.getByText(/Historically informed simulation/)).toHaveCount(0);
});

test('historical presets ignore failed and abandoned comparisons when binding completed sources', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Simulation duration').selectOption('5');
  const configure = page.getByRole('button', { name: 'Configure', exact: true });
  const compareStage = page.getByRole('button', { name: 'Compare', exact: true });
  const run = page.getByRole('button', { name: 'Run comparison' });
  const summary = page.locator('summary').filter({ hasText: 'Historically informed simulation' });
  await page.getByRole('radio', { name: /OPEC\+ production cuts/ }).check();
  await run.click();
  await expect(summary).toContainText('OPEC+ production cuts');

  await configure.click();
  await page.getByRole('radio', { name: /US oil reserve release/ }).check();
  await page.route('**/api/v1/runs', (route) => route.fulfill({
    status: 503, json: { error: { message: 'The simulation engine is busy.' } },
  }), { times: 1 });
  await run.click();
  await expect(page.getByRole('alert')).toContainText('The simulation engine is busy.');
  await compareStage.click();
  await expect(summary).toContainText('OPEC+ production cuts');

  let ready!: () => void;
  let release!: () => void;
  let finished!: () => void;
  const responseReady = new Promise<void>((resolve) => { ready = resolve; });
  const held = new Promise<void>((resolve) => { release = resolve; });
  const delivered = new Promise<void>((resolve) => { finished = resolve; });
  await page.route('**/api/v1/runs', async (route) => {
    const response = await route.fetch();
    expect(response.ok()).toBe(true);
    ready();
    await held;
    try {
      await route.fulfill({ response });
    } finally {
      finished();
    }
  }, { times: 1 });
  await configure.click();
  await expect(page.getByRole('radio', { name: /US oil reserve release/ })).toBeChecked();
  await run.click();
  await responseReady;
  await compareStage.click();
  await expect(summary).toContainText('OPEC+ production cuts');
  await configure.click();
  await page.getByRole('radio', { name: /Banking sector turmoil/ }).check();
  await run.click();
  await expect(summary).toContainText('Banking sector turmoil');
  release();
  await delivered;
  await expect(summary).toContainText('Banking sector turmoil');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('compares two independent continuations from a later checkpoint with prior fills', async ({ page }) => {
  await page.goto('/');
  const generated = page.waitForResponse('**/api/v1/runs');
  await page.getByRole('button', { name: 'Run example' }).click();
  const comparison: Comparison = await (await generated).json();
  const original = comparison.runs.find((run) => run.policy === 'twap')!;
  const point = original.eligible_checkpoints.find((item) => item.prior_filled_contracts > 0)!;
  const prefix = original.fills.filter((fill) => fill.time_ns < point.time_ns);
  expect(prefix.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'TWAP-style', exact: true }).click();
  await page.getByRole('button', { name: 'Investigate TWAP-style' }).click();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await page.getByLabel('Decision to replace').selectOption(point.checkpoint_id);
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  const requests: BranchRequest[] = [];
  const responses: BranchResult[] = [];
  await page.route('**/api/v1/branches', async (route) => {
    expect(requests.length).toBe(responses.length);
    requests.push(route.request().postDataJSON());
    const actual = await route.fetch();
    expect(actual.ok()).toBe(true);
    responses.push(await actual.json());
    await route.fulfill({ response: actual });
  });
  await page.getByRole('button', { name: 'Compare all alternatives' }).click();
  await expect(page.getByText(`Both alternatives share verified market tape and history to ${clock(point.time_ns)}.`)).toBeVisible();
  expect(requests.map((entry) => entry.alternate_policy)).toEqual(['immediate', 'liquidity_aware']);
  const table = page.getByRole('table', { name: 'All policies at deadline' });
  await expect(table.getByRole('row')).toHaveCount(4);
  const rows = [original, ...responses.map((item) => item.alternative)];
  for (const [index, run] of rows.entries()) {
    const row = table.getByRole('row').nth(index + 1);
    await expect(row).toContainText(signed(run.net_pnl_cents));
    await expect(row).toContainText(`${run.filled_contracts} / ${run.intended_contracts} CL · ${percent(run.fill_rate)}`);
    await expect(row).toContainText(`${number(run.remaining_exposure_barrels)} bbl`);
  }
  for (const [index, branch] of responses.entries()) {
    expect(requests[index]).toMatchObject({
      original_policy: original.policy, original_result_digest: original.result_digest, checkpoint_id: point.checkpoint_id,
      tape_digest: comparison.market_tape.tape_digest, prefix_digest: point.prefix_digest,
    });
    expect(branch.original).toEqual(original);
    expect(branch.ancestry).toMatchObject({
      original_result_digest: original.result_digest, tape_digest: comparison.market_tape.tape_digest,
      checkpoint_id: point.checkpoint_id, time_ns: point.time_ns, prefix_digest: point.prefix_digest,
      prior_filled_contracts: point.prior_filled_contracts,
    });
    expect(branch.alternative.fills.filter((fill) => fill.time_ns < point.time_ns)).toEqual(prefix);
    expect(branch.alternative.deadline_ns).toBe(original.deadline_ns);
    expect(branch.net_pnl_delta_cents).toBe(branch.alternative.net_pnl_cents - original.net_pnl_cents);
    expect(Object.values(branch.attribution_deltas_cents).reduce((sum, change) => sum + change, 0)).toBe(branch.net_pnl_delta_cents);
  }
  await table.getByRole('button', { name: 'Inspect Liquidity-aware' }).click();
  await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware' })).toBeVisible();
  await expect(page.getByText('No component changed, so net P&L is identical.')).toBeVisible();
  expect(await above(page, '#all-policies-heading', '#sync-heading')).toBe(true);
  expect(requests).toHaveLength(2);
});

test('a partial all-policy comparison retries only the failed policy', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).click();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  const requests: string[] = [];
  await page.route('**/api/v1/branches', (route) => {
    const { alternate_policy } = route.request().postDataJSON() as BranchRequest;
    requests.push(alternate_policy);
    if (requests.length === 2) return route.fulfill({
      status: 503, json: { error: { message: 'The simulation engine is busy.' } },
    });
    return route.continue();
  });
  await page.getByRole('button', { name: 'Compare all alternatives' }).click();
  await expect(page.getByRole('alert')).toContainText('Liquidity-aware failed. The simulation engine is busy.');
  await expect(page.getByText('1 of 2 alternatives verified at the 02:05 checkpoint.')).toBeVisible();
  const table = page.getByRole('table', { name: 'All policies at deadline' });
  await expect(table.getByRole('row')).toHaveCount(3);
  await expect(table).toContainText('-$16,200.00');
  await expect(table.getByRole('row', { name: /Liquidity-aware/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Try again · Liquidity-aware' }).click();
  await expect(table.getByRole('row')).toHaveCount(4);
  await expect(page.getByText('Both alternatives share verified market tape and history to 02:05.')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(requests).toEqual(['twap', 'liquidity_aware', 'liquidity_aware']);
});

test('leaving an in-flight comparison for another checkpoint discards its response and second request', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Run example' }).click();
  await page.getByRole('button', { name: 'TWAP-style', exact: true }).click();
  await page.getByRole('button', { name: 'Investigate TWAP-style' }).click();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  const points = page.getByLabel('Decision to replace');
  const oldPoint = await points.inputValue();
  const newPoint = await points.getByRole('option').nth(1).getAttribute('value');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  const requests: BranchRequest[] = [];
  page.on('request', (sent) => {
    if (sent.url().endsWith('/branches')) requests.push(sent.postDataJSON());
  });
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  let ready!: () => void;
  const received = new Promise<void>((resolve) => { ready = resolve; });
  let released!: () => void;
  const delivered = new Promise<void>((resolve) => { released = resolve; });
  await page.route('**/api/v1/branches', async (route) => {
    const actual = await route.fetch();
    ready();
    await held;
    try {
      await route.fulfill({ response: actual });
    } finally {
      released();
    }
  }, { times: 1 });
  await page.getByRole('button', { name: 'Compare all alternatives' }).click();
  await received;
  await expect(page.getByText(/replaying Immediate/)).toBeVisible();
  await page.getByRole('button', { name: 'Back to investigation' }).click();
  await points.selectOption(newPoint!);
  await expect(page.getByRole('button', { name: 'Replay', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  release();
  await delivered;
  await expect(page.getByRole('table', { name: 'All policies at deadline' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Compare all alternatives' }).click();
  await expect(page.getByText('Both alternatives share verified market tape and history to 02:40.')).toBeVisible();
  expect(requests.map((sent) => sent.checkpoint_id)).toEqual([oldPoint, newPoint, newPoint]);
  await page.getByRole('button', { name: 'Configure', exact: true }).click();
  await page.getByLabel('Simulation duration').selectOption('5');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Replay', exact: true })).toBeDisabled();
});
