import { expect, test } from '@playwright/test';
import type { BranchResult, Checkpoint, Fill, Run } from '../src/api/schema';
import { executionPrices, matchesCheckpoint, unhedgedPnl, waterfall } from '../src/format';
import { historicalPresets, matchesPreset, type HistoricalPresetId } from '../src/HistoricalContext';

test('historical presets match only configurations carrying the selected preset’s inputs', () => {
  const ids = Object.keys(historicalPresets) as HistoricalPresetId[];
  for (const selected of ids) {
    for (const returned of ids) {
      expect(matchesPreset({ ...historicalPresets[returned].config, seed: 28 }, selected)).toBe(selected === returned);
    }
    const config = historicalPresets[selected].config;
    expect(matchesPreset({ ...config, scenario: 'normal' }, selected)).toBe(false);
    expect(matchesPreset({ ...config, initial_price_ticks: config.initial_price_ticks + 1 }, selected)).toBe(false);
  }
});

test('execution prices weight arrival by CL and display the ledger selling average to four decimals', () => {
  const fills = [{ fill_qty: 1, arrival_mark_ticks: 8000 }, { fill_qty: 3, arrival_mark_ticks: 8011 }] as Fill[];
  expect(executionPrices({ fills, average_sell_price_ticks: 8002.75 })).toEqual({ arrival: '$80.0825', sale: '$80.0275' });
  expect(executionPrices({ fills: [], average_sell_price_ticks: null })).toEqual({ arrival: 'N/A', sale: 'N/A' });
});

test('unhedged reference is unavailable when markets or physical outcomes disagree', () => {
  const reference = { physical_pnl_cents: 0, initial_mark_ticks: 80, terminal_mark_ticks: 80, decision_time_ns: 1, deadline_ns: 2 } as Run;
  const comparison = { scenario_config: { inventory_barrels: 10_000 }, runs: [reference, reference] };
  expect(unhedgedPnl(comparison)).toBe(0);
  for (const change of [{ physical_pnl_cents: 1 }, { initial_mark_ticks: 81 }, { terminal_mark_ticks: 81 }, { decision_time_ns: 0 }, { deadline_ns: 3 }]) {
    expect(unhedgedPnl({ ...comparison, runs: [reference, { ...reference, ...change }] })).toBeUndefined();
  }
});

test('checkpoint verification rejects a mismatch in any required identity or prior fill', () => {
  const prior = { time_ns: 1, fill_qty: 3, fill_price_ticks: 8000 } as Fill;
  const point: Checkpoint = {
    checkpoint_id: 'checkpoint-1', decision_id: 'decision-1', time_ns: 2,
    prior_filled_contracts: 3, remaining_contracts: 7, prefix_digest: 'prefix',
  };
  const original = {
    run_id: 'twap', policy: 'twap', result_digest: 'original', deadline_ns: 3, fills: [prior],
  } as Run;
  const result = {
    original,
    alternative: { ...original, policy: 'immediate', fills: [prior, { ...prior, time_ns: point.time_ns }] },
    market_tape: { tape_digest: 'tape' },
    ancestry: {
      original_result_digest: original.result_digest, tape_digest: 'tape', checkpoint_id: point.checkpoint_id,
      time_ns: point.time_ns, prefix_digest: point.prefix_digest, prior_filled_contracts: point.prior_filled_contracts,
      alternate_policy: 'immediate',
    },
  } as BranchResult;
  expect(matchesCheckpoint(result, original, point, 'tape', 'immediate')).toBe(true);
  for (const [field, value] of Object.entries(result.ancestry)) {
    const changed = { ...result, ancestry: { ...result.ancestry, [field]: typeof value === 'number' ? value + 1 : `${value}-stale` } };
    expect(matchesCheckpoint(changed, original, point, 'tape', 'immediate'), field).toBe(false);
  }
  const wrongOriginal = { ...result, original: { ...original, run_id: 'other' } };
  const wrongTape = { ...result, market_tape: { ...result.market_tape, tape_digest: 'other' } };
  expect(matchesCheckpoint(wrongOriginal, original, point, 'tape', 'immediate')).toBe(false);
  expect(matchesCheckpoint(wrongTape, original, point, 'tape', 'immediate')).toBe(false);
  for (const mismatch of [{ deadline_ns: 4 }, { fills: [] }, { fills: [{ ...prior, fill_price_ticks: 8001 }] }]) {
    const changed = { ...result, alternative: { ...result.alternative, ...mismatch } };
    expect(matchesCheckpoint(changed, original, point, 'tape', 'immediate')).toBe(false);
  }
});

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
