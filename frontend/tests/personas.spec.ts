import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import type { Comparison } from '../src/api/schema';

async function screenshot(page: Page, name: string) {
  const path = process.env.TRADESTRESS_CAPTURE_DIR;
  if (!path) return;
  mkdirSync(path, { recursive: true });
  await page.screenshot({ path: resolve(path, `${name}.png`), fullPage: true, animations: 'disabled' });
}
// Input: page, config fields | Action: fill the Configure form and run a real comparison | Output: none
async function configure(page: Page, fields: { scenario?: string; minutes?: string; direction?: string; inventory: string; target: string; seed?: string }) {
  await page.goto('/');
  if (fields.scenario) await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption(fields.scenario);
  await page.getByLabel('Simulation duration').selectOption(fields.minutes ?? '5');
  if (fields.direction) await page.getByLabel('Shock direction').selectOption(fields.direction);
  await page.getByLabel('Existing crude inventory (barrels)').fill(fields.inventory);
  await page.getByLabel('Target short futures (CL contracts)').fill(fields.target);
  if (fields.seed) {
    await page.getByText('Advanced inputs').click();
    await page.getByLabel('Tape seed').fill(fields.seed);
  }
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
}

test('hackathon judge reads outcome, cause and counterfactual without scrolling past charts', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('No physical oil is bought and no real trades are placed.')).toBeVisible();
  await page.getByRole('button', { name: 'Run example' }).click();
  // Outcome and the next action are inside the first two screens at 1440 × 960.
  const action = await page.getByRole('button', { name: 'Investigate Immediate' }).boundingBox();
  expect(action!.y).toBeLessThan(960 * 1.2);
  await screenshot(page, 'judge-compare');
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  const cause = await page.getByLabel('Finding').boundingBox();
  expect(cause!.y).toBeLessThan(960);
  await screenshot(page, 'judge-investigate');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative strategy').selectOption('twap');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('region', { name: 'Why the result changed' })).toContainText('-$12,000.00');
  await screenshot(page, 'judge-replay');
});

test('junior commodity trader identifies residual barrels and opens execution evidence', async ({ page }) => {
  await configure(page, { inventory: '150000', target: '100' });
  await expect(page.getByRole('heading', { name: 'All strategies on the same market tape' })).toBeVisible();
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  const finding = page.getByLabel('Finding');
  await expect(finding).toContainText('IOC remainder expired after the visible bids were exhausted');
  await expect(finding).toContainText('unhedged target barrels');
  await expect(page.getByRole('region', { name: 'Pre-decision book' })).toBeVisible();
  // Planned exposure is a separate category for barrels left outside the 100 CL target.
  await page.getByRole('button', { name: /Planned exposure/ }).click();
  await expect(finding).toContainText('50,000 barrels were deliberately left outside the hedge');
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await page.getByText('Recorded events').click();
  await page.getByRole('button', { name: 'Open the selected time in market replay' }).click();
  await expect(page.getByRole('heading', { name: 'Market replay: Immediate at selected time' })).toBeVisible();
  await screenshot(page, 'trader-evidence');
  await page.getByRole('button', { name: 'Investigate', exact: true }).click();
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Original vs alternative at deadline' })).toBeVisible();
  await expect(page.getByText(/Liquidity-aware produced/)).toBeVisible();
  await screenshot(page, 'trader-branch');
});

test('trading developer checks a late, filled prefix and replaces the branch', async ({ page }) => {
  await configure(page, { inventory: '25000', target: '25' });
  await page.getByRole('button', { name: 'TWAP-style', exact: true }).click();
  await page.getByRole('button', { name: 'Investigate TWAP-style' }).click();
  await page.getByRole('button', { name: /Timing/ }).click();
  await page.getByLabel('Decision to replace').selectOption('checkpoint-2');
  // Selecting an event that belongs to no decision must not move the fork to another checkpoint.
  await page.getByText('Recorded events').click();
  await page.getByRole('button', { name: 'Reference-price change' }).first().click();
  await expect(page.getByLabel('Decision to replace')).toHaveValue('checkpoint-2');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await expect(page.getByText('10 contracts', { exact: true }).first()).toBeVisible();
  await page.getByLabel('Alternative strategy').selectOption('immediate');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByText(/Same market tape and history to .* verified/)).toBeVisible();
  await expect(page.getByText(/The six changes sum exactly to/)).toBeVisible();
  await page.getByText('Replay identity').click();
  await expect(page.getByText('External tape SHA-256')).toBeVisible();
  await screenshot(page, 'developer-verified-prefix');
  await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware' })).toBeVisible();
  // Returning keeps the checkpoint chosen for the fork.
  await page.getByRole('button', { name: 'Back to investigation' }).click();
  await expect(page.getByLabel('Decision to replace')).toHaveValue('checkpoint-2');
});

test('finance learner interprets an unfilled positive outcome on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const generated = page.waitForResponse('**/api/v1/runs');
  await configure(page, { scenario: 'liquidity_crisis', inventory: '3000', target: '1', seed: '28' });
  const metrics = page.getByRole('group', { name: 'Immediate final metrics at deadline' });
  await expect(metrics).toContainText('+$630.00');
  await expect(metrics).toContainText('0 / 1 CL');
  expect(await page.locator('.policy-table').evaluate((table) => table.scrollWidth <= table.clientWidth)).toBe(true);
  await expect(page.getByLabel('Replay state at 02:05')).toContainText('before the order decision');
  await screenshot(page, 'learner-mobile');
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await expect(page.getByLabel('Finding')).toContainText('expired unfilled because the bid side was empty when the order arrived');
  await expect(page.getByLabel('Finding')).toContainText('requested 1 CL with 0 CL bid visible → filled 0 CL');
  await expect(page.getByRole('region', { name: 'Pre-decision book' })).toContainText('No bid');
  // With no fills, execution price gap has no linked decision: honest empty state, no book or rewind.
  await page.getByRole('button', { name: /Execution price gap/ }).click();
  await expect(page.getByLabel('Finding')).toContainText('No contracts filled, so there is no execution price gap.');
  await expect(page.getByRole('region', { name: 'Pre-decision book' })).toHaveCount(0);
  await expect(page.getByText('This component is not linked to an order decision')).toBeVisible();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative strategy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  // Lower P&L with fewer exposed barrels is reported as a trade-off, not a recommendation.
  await expect(page.getByText(/This is a trade-off/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await screenshot(page, 'learner-mobile-branch');

  await page.getByRole('button', { name: 'Compare all alternatives' }).click();
  await expect(page.getByText('Both alternatives share verified market tape and history to 02:05.')).toBeVisible();
  const compare = page.getByRole('table', { name: 'All policies at deadline' });
  await expect(compare.getByRole('row', { name: /TWAP-style/ })).toContainText('0 / 1 CL · 0%');
  await compare.getByRole('button', { name: 'Inspect TWAP-style' }).click();
  await expect(page.getByText('No component changed, so net P&L is identical.')).toBeVisible();
  const comparison: Comparison = await (await generated).json();
  const filled = comparison.runs.find((run) => run.policy === 'liquidity_aware')!;
  expect(filled.filled_contracts).toBe(1);
  expect(filled.eligible_checkpoints.every((point) =>
    point.remaining_contracts > 0 && point.time_ns <= filled.fills[0].time_ns)).toBe(true);
});

test('positive incomplete hedge still discloses the unfilled target', async ({ page }) => {
  await configure(page, { direction: 'up', inventory: '25000', target: '25', seed: '31' });
  await page.getByRole('button', { name: 'Investigate Immediate' }).click();
  await expect(page.getByRole('button', { name: /Incomplete hedge/ })).toHaveAttribute('aria-pressed', 'true');
  const finding = page.getByLabel('Finding');
  await expect(finding).toContainText('unfilled 7 CL');
  await expect(finding).toContainText('This is a gain from the price move, yet those barrels stayed exposed to it.');
  await expect(page.getByRole('button', { name: /Incomplete hedge/ })).toContainText('Gain');
});

test('live validation keeps setup editable and a real zero valuation stays neutral', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Advanced inputs').click();
  await page.getByLabel('Initial price (ticks)').fill('100');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('alert')).toContainText('Configured downward shock');
  await page.getByLabel('Initial price (ticks)').fill('8000');
  await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('normal');
  await page.getByLabel('Existing crude inventory (barrels)').fill('2000');
  await page.getByLabel('Target short futures (CL contracts)').fill('1');
  await page.getByLabel('Simulation duration').selectOption('5');
  await page.getByLabel('Tape seed').fill('26');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  const net = page.getByRole('group', { name: 'Immediate final metrics at deadline' }).getByText('$0.00', { exact: true });
  await expect(net).toBeVisible();
  await expect(net).not.toHaveClass(/positive|negative/);
});
