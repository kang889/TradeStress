import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

async function screenshot(page: Page, name: string) {
  const path = process.env.TRADESTRESS_CAPTURE_DIR;
  if (!path) return;
  mkdirSync(path, { recursive: true });
  await page.screenshot({ path: resolve(path, `${name}.png`), fullPage: true, animations: 'disabled' });
}

test('junior commodity trader identifies residual barrels and opens execution evidence', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Replay duration').selectOption('5');
  await page.getByLabel('Existing crude inventory (barrels)').fill('150000');
  await page.getByLabel('Target short (CL contracts)').fill('100');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('heading', { name: 'Final results at deadline' })).toBeVisible();
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  const evidence = page.getByRole('region', { name: 'Contribution evidence' });
  await expect(evidence).toContainText('contracts remained open');
  await expect(evidence).toContainText('available bids exhausted');
  await expect(page.getByRole('region', { name: 'Pre-decision book' })).toBeVisible();
  await page.getByRole('button', { name: 'Show this decision on the timeline' }).click();
  await expect(page.getByRole('heading', { name: 'Immediate timeline' })).toBeFocused();
  await screenshot(page, 'trader-evidence');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative policy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Branch comparison' })).toBeVisible();
  await expect(page.getByText('In this hypothetical scenario,')).toBeVisible();
  await screenshot(page, 'trader-branch');
});

test('trading developer checks a late, filled prefix and replaces the branch', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Replay duration').selectOption('5');
  await page.getByLabel('Existing crude inventory (barrels)').fill('25000');
  await page.getByLabel('Target short (CL contracts)').fill('25');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await page.getByRole('button', { name: 'TWAP-style', exact: true }).click();
  await page.getByRole('button', { name: /Timing/ }).click();
  await page.getByLabel('Pre-decision checkpoint').selectOption('checkpoint-2');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await expect(page.getByText('10 contracts', { exact: true }).first()).toBeVisible();
  await page.getByLabel('Alternative policy').selectOption('immediate');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByText('Shared prefix verified')).toBeVisible();
  await page.getByText('Replay identity').click();
  await expect(page.getByText('External tape SHA-256')).toBeVisible();
  await screenshot(page, 'developer-verified-prefix');
  await page.getByLabel('Alternative policy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Replace branch' }).click();
  await expect(page.getByRole('columnheader', { name: 'Alternative · Liquidity-aware' })).toBeVisible();
});

test('finance learner interprets an unfilled positive outcome on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('liquidity_crisis');
  await page.getByLabel('Replay duration').selectOption('5');
  await page.getByLabel('Existing crude inventory (barrels)').fill('3000');
  await page.getByLabel('Target short (CL contracts)').fill('1');
  await page.getByText('Advanced inputs').click();
  await page.getByLabel('Tape seed').fill('28');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  const metrics = page.getByRole('region', { name: 'Immediate final metrics at deadline' });
  await expect(metrics).toContainText('+$630.00');
  await expect(metrics).toContainText('0 / 1 CL');
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await expect(page.getByRole('region', { name: 'Order book', exact: true })).toContainText('No bid');
  await expect(page.getByRole('region', { name: 'Pre-decision book' })).toContainText('No bid');
  expect(await page.locator('.policy-table').evaluate((table) => table.scrollWidth <= table.clientWidth)).toBe(true);
  await screenshot(page, 'learner-mobile');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await page.getByLabel('Alternative policy').selectOption('liquidity_aware');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Branch comparison' })).toBeVisible();
  await screenshot(page, 'learner-mobile-branch');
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
  await page.getByLabel('Target short (CL contracts)').fill('1');
  await page.getByLabel('Replay duration').selectOption('5');
  await page.getByLabel('Tape seed').fill('26');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  const net = page.getByRole('region', { name: 'Immediate final metrics at deadline' }).getByText('$0.00', { exact: true });
  await expect(net).toBeVisible();
  await expect(net).not.toHaveClass(/positive|negative/);
});
