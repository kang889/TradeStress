import type { Run } from './api/schema';

export const second = 1_000_000_000;
export const policies = ['immediate', 'twap', 'liquidity_aware'] as const;
export const policyLabel = {
  immediate: 'Immediate',
  twap: 'TWAP-style',
  liquidity_aware: 'Liquidity-aware',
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
