import type { Run } from './api/schema';

export const second = 1_000_000_000;
export const policies = ['immediate', 'twap', 'liquidity_aware'] as const;
export const policyLabel = {
  immediate: 'Immediate',
  twap: 'TWAP-style',
  liquidity_aware: 'Liquidity-aware',
};
// One-line policy descriptions for the comparison view (§9.3).
export const policyDescription = {
  immediate: 'One attempt at the decision time',
  twap: 'Scheduled equal-size slices',
  liquidity_aware: 'Adjusts child orders to visible depth and time',
};
export const scenarioLabel = {
  normal: 'Normal',
  inventory_shock: 'Inventory shock',
  liquidity_crisis: 'Liquidity crisis',
};

const numberFormat = new Intl.NumberFormat('en-US');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const number = (value: number) => numberFormat.format(value);
export const money = (cents: number) => currency.format(cents / 100);
// Input: USD/barrel string | Action: convert to integer price ticks (cents/barrel), no float residue | Output: ticks or undefined
export const dollarsToTicks = (input: string) => {
  const value = Number(input);
  return input === '' || Number.isNaN(value) ? undefined : Math.round(value * 100);
};
// Input: price ticks | Action: render ticks as a plain USD/barrel amount | Output: fixed-2 string
export const dollars = (ticks: number) => (ticks / 100).toFixed(2);
export const signed = (cents: number) => (cents > 0 ? '+' : '') + money(cents);
export const percent = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'percent', maximumFractionDigits: 1,
}).format(value);
export const tone = (value: number) => value < 0 ? 'negative' : value > 0 ? 'positive' : '';

export function clock(time: number) {
  const seconds = Math.floor(time / second);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function snapshotAt(run: Run, time: number) {
  return run.snapshots.findLast((snapshot) => snapshot.time_ns <= time) ?? run.snapshots[0];
}
