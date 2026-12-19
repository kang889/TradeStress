import type { Contribution } from './api/schema';
import { glossary, type Term } from './format';

// Definitions relevant to each contribution, shown beside its evidence.
export const terms: Record<Contribution['id'], Term[]> = {
  planned_exposure_pnl: ['hedge'], incomplete_hedge_pnl: ['incomplete', 'ioc'], timing_pnl: [],
  execution_price_pnl: ['execution', 'ioc'], fee_pnl: [], basis_pnl: ['basis'],
};

// Input: term ids | Action: optional keyboard-accessible definitions with their source | Output: details list
export function Terms({ ids }: { ids: Term[] }) {
  if (!ids.length) return null;
  return <div className="terms">{ids.map((id) => <details key={id} className="term">
    <summary>What is {glossary[id].term}?</summary>
    <p>{glossary[id].text}</p>
    <a href={glossary[id].url} target="_blank" rel="noreferrer">Source: {glossary[id].source}</a>
  </details>)}</div>;
}
