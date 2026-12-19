import { expect, test } from '@playwright/test';
import { waterfall } from '../src/format';

// Helper tests with directly supplied signed cents (§9.7.5); these are not observed market results.
const rows = (...changes: number[]) => changes.map((change, i) => ({ id: `c${i}`, label: `C${i}`, change }));

test('waterfall runs cumulative sums from zero and reconciles to the total', () => {
  const result = waterfall(rows(0, -1_200_000, 0, 60_000, 0, 0), -1_140_000);
  expect(result.steps.map((step) => [step.start, step.end])).toEqual([[0, -1_200_000], [-1_200_000, -1_140_000]]);
  expect(result.zero.map((row) => row.id)).toEqual(['c0', 'c2', 'c4', 'c5']);
  expect([result.min, result.max, result.reconciles]).toEqual([-1_200_000, 0, true]);
});

test('waterfall scale includes zero, intermediate extrema and a total that crosses zero', () => {
  const result = waterfall(rows(50_000, -80_000, 10_000), -20_000);
  expect(result.steps.map((step) => step.end)).toEqual([50_000, -30_000, -20_000]);
  expect([result.min, result.max, result.reconciles]).toEqual([-30_000, 50_000, true]);
});

test('waterfall handles all-positive, tie and all-zero cases', () => {
  expect(waterfall(rows(100, 200), 300)).toMatchObject({ min: 0, max: 300, reconciles: true });
  const tie = waterfall(rows(500, -500), 0);
  expect([tie.steps.length, tie.min, tie.max, tie.reconciles]).toEqual([2, 0, 500, true]);
  const none = waterfall(rows(0, 0, 0, 0, 0, 0), 0);
  expect([none.steps.length, none.zero.length, none.min, none.max]).toEqual([0, 6, 0, 0]);
});

test('waterfall reports a reconciliation failure instead of changing the server total', () => {
  const result = waterfall(rows(-100, 50), -60);
  expect([result.sum, result.reconciles]).toEqual([-50, false]);
  expect(result.min).toBe(-100);
  expect(result.max).toBe(0);
});
