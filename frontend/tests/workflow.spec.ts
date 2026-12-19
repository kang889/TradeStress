import { expect, test } from '@playwright/test';

test('real engine evidence leads to a same-tape decision fork', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Run golden fixture' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Immediate final metrics at deadline' })).toContainText('-$4,800.00');
  await expect(page.getByRole('region', { name: 'Immediate final metrics at deadline' })).toContainText('8 / 10 CL');
  await expect(page.getByRole('region', { name: 'Immediate final metrics at deadline' })).toContainText('80%');
  await page.getByRole('button', { name: /Incomplete hedge/ }).click();
  await expect(page.getByRole('region', { name: 'Contribution evidence' })).toContainText('2 of 10');
  await page.getByRole('button', { name: 'decision-0', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Order book' })).toContainText('Immediately before');
  await expect(page.getByRole('region', { name: 'Order book' })).toContainText('$79.90');
  await page.getByRole('button', { name: 'Rewind & test another strategy' }).click();
  await expect(page.getByRole('heading', { name: 'Counterfactual replay' })).toBeVisible();
  await page.getByLabel('Alternative policy').selectOption('twap');
  await page.getByRole('button', { name: 'Run alternative' }).click();
  await expect(page.getByRole('heading', { name: 'Branch comparison' })).toBeVisible();
  await expect(page.getByText('Shared prefix verified')).toBeVisible();
  await expect(page.getByText('$11,400.00 lower')).toBeVisible();
  await page.getByRole('button', { name: 'Return to original' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('responsive setup permits a generated positive scenario and visible seek feedback', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByLabel('Replay duration').selectOption('5');
  await page.getByLabel('Shock direction').selectOption('up');
  await page.getByLabel('Existing crude inventory (barrels)').fill('120000');
  await page.getByLabel('Target short (CL contracts)').fill('100');
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('heading', { name: 'Compare execution strategies' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Immediate final metrics at deadline' })).toContainText('+');
  await page.getByRole('button', { name: 'Skip to results' }).click();
  await expect(page.getByText('At deadline · 05:00')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
