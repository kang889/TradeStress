import type { BranchResult, Checkpoint, Comparison, Contribution, Decision, Run } from './api/schema';

export const second = 1_000_000_000;
export const policies = ['immediate', 'twap', 'liquidity_aware'] as const;
export type Policy = Run['policy'];
export type ContributionId = Contribution['id'];
export type Stage = 'configure' | 'compare' | 'investigate' | 'replay';
// Investigation context owned by App so it survives stage changes (§9.1).
export type Focus = {
  cursor: number; cursorDecision?: string; category?: ContributionId;
  decisionId?: string; eventId?: string; checkpointId?: string;
};
export type Replay = {
  key: string; policy: Policy; point: Checkpoint; alternate: Policy; detail?: Policy;
  results: Partial<Record<Policy, BranchResult>>; showAll?: boolean;
};

export function matchesCheckpoint(result: BranchResult, original: Run, point: Checkpoint, tape: string, alternate: Policy) {
  const { ancestry, original: baseline, alternative } = result;
  if (baseline.run_id !== original.run_id || baseline.policy !== original.policy
    || baseline.result_digest !== original.result_digest || ancestry.original_result_digest !== original.result_digest
    || ancestry.tape_digest !== tape || result.market_tape.tape_digest !== tape
    || ancestry.checkpoint_id !== point.checkpoint_id || ancestry.time_ns !== point.time_ns
    || ancestry.prefix_digest !== point.prefix_digest || ancestry.prior_filled_contracts !== point.prior_filled_contracts
    || baseline.deadline_ns !== original.deadline_ns || alternative.deadline_ns !== original.deadline_ns
    || ancestry.alternate_policy !== alternate || alternative.policy !== alternate || alternate === original.policy) return false;

  const priorFills = (run: Run) => JSON.stringify(run.fills.filter((fill) => fill.time_ns < point.time_ns));
  const prefix = priorFills(original);
  return priorFills(alternative) === prefix && priorFills(baseline) === prefix;
}
export type TraceRecord = Run['events'][number] | Run['fills'][number] | Decision;

export const policyLabel = {
  immediate: 'Immediate',
  twap: 'TWAP-style',
  liquidity_aware: 'Liquidity-aware',
};
export const policyDescription = {
  immediate: 'One IOC attempt for the full target',
  twap: 'Scheduled IOC slices',
  liquidity_aware: 'Adapts order size to bid depth within a price bound, time left and remaining target',
};
export const scenarioLabel = {
  normal: 'Normal',
  inventory_shock: 'Inventory shock',
  liquidity_crisis: 'Liquidity crisis',
};
// Facts restate the synthetic generator contract (BUILD.md §4.3), not market claims.
export const scenarioDescription = {
  normal: 'The reference mark moves at most one tick a second; five bid and ask levels of 3–10 CL refresh every second.',
  inventory_shock: 'Normal liquidity plus one hypothetical price jump of the chosen size at the midpoint of the window.',
  liquidity_crisis: 'From the decision time through the next third of the window, the bid–ask half-spread widens to 6 ticks with 0–2 CL per level; normal depth then returns.',
};

const numberFormat = new Intl.NumberFormat('en-US');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const weightedCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 4, maximumFractionDigits: 4,
});
export const number = (value: number) => numberFormat.format(value);
export const money = (cents: number) => currency.format(cents / 100);
export const signed = (cents: number) => (cents > 0 ? '+' : '') + money(cents);
// Input: price ticks (cents/barrel) | Action: signed USD per barrel | Output: e.g. "-$2.00/bbl"
export const perBarrel = (ticks: number) => `${signed(ticks)}/bbl`;
export const percent = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'percent', maximumFractionDigits: 1,
}).format(value);
export const tone = (value: number) => value < 0 ? 'negative' : value > 0 ? 'positive' : '';
// Input: signed cents | Action: word for the sign so meaning never relies on colour | Output: label
export const direction = (cents: number) => cents < 0 ? 'Loss' : cents > 0 ? 'Gain' : 'No effect';
export const plural = (count: number, word: string) => `${number(count)} ${word}${count === 1 ? '' : 's'}`;

// Input: USD/barrel text, tick bounds | Action: exact string-to-integer-cents parse, rejecting extra precision or range | Output: ticks or error
export function parseTicks(text: string, min: number, max: number): { ticks?: number; error?: string } {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) return { error: 'Enter a USD amount with at most two decimal places, for example 2.00.' };
  const ticks = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  if (ticks < min || ticks > max) return { error: `Enter between ${money(min)} and ${money(max)} per barrel.` };
  return { ticks };
}
export const dollars = (ticks: number) => (ticks / 100).toFixed(2);

export function clock(time: number) {
  const seconds = Math.floor(time / second);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function executionPrices(run: Pick<Run, 'fills' | 'average_sell_price_ticks'>) {
  const quantity = run.fills.reduce((sum, fill) => sum + fill.fill_qty, 0);
  const arrival = run.fills.reduce((sum, fill) => sum + fill.fill_qty * fill.arrival_mark_ticks, 0);
  return {
    arrival: quantity ? weightedCurrency.format(arrival / quantity / 100) : 'N/A',
    sale: quantity && run.average_sell_price_ticks !== null ? weightedCurrency.format(run.average_sell_price_ticks / 100) : 'N/A',
  };
}

export function unhedgedPnl(comparison: Pick<Comparison, 'runs' | 'scenario_config'>) {
  const [reference] = comparison.runs;
  if (reference && comparison.scenario_config.inventory_barrels !== undefined && comparison.runs.every((run) =>
    run.physical_pnl_cents === reference.physical_pnl_cents &&
    run.decision_time_ns === reference.decision_time_ns && run.deadline_ns === reference.deadline_ns &&
    run.initial_mark_ticks === reference.initial_mark_ticks && run.terminal_mark_ticks === reference.terminal_mark_ticks
  )) return reference.physical_pnl_cents;
}

export const executionStatus = { full: 'Full fill', partial: 'Partial fill', unfilled: 'No fill', skipped: 'No order submitted' };

export function executionRecords(run: Run) {
  type ExecutionEvent = Extract<TraceRecord, { kind: 'submit' | 'fill' | 'ioc_expire' }>;
  const byDecision = new Map<string, ExecutionEvent[]>();
  for (const event of [...run.events, ...run.fills]) {
    if (event.kind !== 'submit' && event.kind !== 'fill' && event.kind !== 'ioc_expire') continue;
    const records = byDecision.get(event.decision_id) ?? [];
    records.push(event);
    byDecision.set(event.decision_id, records);
  }
  return run.decisions.map((decision) => {
    const records = byDecision.get(decision.decision_id) ?? [];
    let submitted = 0;
    let filled = 0;
    let remainder = 0;
    for (const event of records) {
      if (event.kind === 'submit') submitted += event.requested_qty;
      if (event.kind === 'fill') filled += event.fill_qty;
      if (event.kind === 'ioc_expire') remainder += event.unfilled_qty;
    }
    const status: keyof typeof executionStatus = !submitted ? 'skipped' : !filled ? 'unfilled' : filled < submitted ? 'partial' : 'full';
    return { decision, submitted, filled, remainder, status, records: records.sort((a, b) => a.sequence - b.sequence) };
  });
}

export function snapshotAt(run: Run, time: number) {
  return run.snapshots.findLast((snapshot) => snapshot.time_ns <= time) ?? run.snapshots[0];
}

// Input: run, cursor, optional pre-decision id | Action: pick the authoritative snapshot and P&L point for that instant | Output: selected-time state
export function stateAt(run: Run, cursor: number, preDecision?: string) {
  const decision = preDecision ? run.decisions.find((item) => item.decision_id === preDecision && item.time_ns === cursor) : undefined;
  const snapshot = (decision && run.snapshots.findLast((item) => item.time_ns === decision.time_ns && item.sequence < decision.sequence))
    ?? snapshotAt(run, cursor);
  const point = run.pnl_path.findLast((item) => item.sequence <= snapshot.sequence);
  const residual = point?.remaining_exposure_barrels
    ?? run.remaining_exposure_barrels + (run.filled_contracts - snapshot.filled_contracts) * 1000;
  return { decision, snapshot, pnl: point?.net_pnl_cents, residual, book: decision?.book ?? snapshot.book };
}

// Input: run | Action: largest absolute nonzero contribution, first in server order on ties | Output: id or undefined when all are zero
export function materialContribution(run: Run): ContributionId | undefined {
  let best: Contribution | undefined;
  for (const row of run.attribution) {
    if (row.signed_cents !== 0 && (!best || Math.abs(row.signed_cents) > Math.abs(best.signed_cents))) best = row;
  }
  return best?.id;
}

// Input: trace record | Action: descriptive event name with no raw ID | Output: label
export function eventLabel(record: TraceRecord): string {
  switch (record.kind) {
    case 'child_decision': return record.reason === 'no_bid' ? 'Decision skipped: no bid' : 'Order decision';
    case 'submit': return 'IOC sell submitted';
    case 'fill': return 'Fill';
    case 'ioc_expire': return 'IOC remainder expired';
    case 'background_add': return 'Resting bid';
    case 'reference_update': return record.reason === 'shock' ? 'Reference-price shock' : 'Reference-price change';
    case 'terminal': return 'Deadline mark';
  }
}

// Input: trace record | Action: concise observation with units | Output: text
export function eventText(record: TraceRecord): string {
  switch (record.kind) {
    case 'child_decision':
      return record.planned_qty > 0
        ? `Requested ${plural(record.planned_qty, 'contract')}; ${number(record.observed_bid_depth)} CL bid visible${record.limit_ticks === null ? '' : ` at or above ${money(record.limit_ticks)}`}`
        : `${plural(record.remaining_contracts, 'contract')} remaining; no bid visible`;
    case 'fill':
      return `${plural(record.fill_qty, 'contract')} at ${money(record.fill_price_ticks)} (arrival mark ${money(record.arrival_mark_ticks)})`;
    case 'submit':
      return `${plural(record.requested_qty, 'contract')} ${record.limit_ticks === null ? 'at market' : `limit ${money(record.limit_ticks)}`}`;
    case 'ioc_expire':
      return `${plural(record.unfilled_qty, 'contract')} cancelled: ${record.reason === 'price_bound' ? 'remaining bids beyond the price limit' : 'visible bids exhausted'}`;
    case 'background_add':
      return `${plural(record.qty, 'contract')} resting at ${money(record.limit_ticks)}`;
    case 'reference_update':
      return `${money(record.prior_mark_ticks)} → ${money(record.mark_ticks)} per barrel`;
    case 'terminal':
      return `${money(record.mark_ticks)} per barrel; ${plural(record.unfilled_contracts, 'contract')} unfilled`;
  }
}

// Short definitions shown at the point of use (§9.7.3); wording matches this model's semantics.
export const glossary = {
  hedge: { term: 'a short hedge with CL futures', source: 'CME short hedge example', url: 'https://www.cmegroup.com/education/courses/introduction-to-energy/introduction-to-crude-oil/learn-about-crude-oil-across-asia-region',
    text: 'Selling WTI crude futures against oil already held. If oil falls, the futures gain offsets the fall in value of the hedged barrels; if oil rises, the futures lose. One CL contract is 1,000 barrels. A hedge reduces price exposure; it is not guaranteed protection or a trading recommendation.' },
  ioc: { term: 'IOC (immediate-or-cancel)', source: 'CME order definitions (Fill and Kill)', url: 'https://www.cmegroup.com/tools-information/webhelp/autocert-ilink-2x/Content/Definitions.html',
    text: 'The order trades at once against resting bids, within its price limit if it has one; any quantity left unfilled is cancelled immediately. "IOC remainder" is that cancelled order quantity, not futures contract expiry. CME Globex calls this order type Fill and Kill.' },
  incomplete: { term: 'Incomplete hedge', source: 'CME futures profit and loss', url: 'https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss',
    text: 'Target contracts not sold by the deadline, valued over the reference-mark move from the decision to the deadline: unfilled CL × 1,000 bbl × (deadline mark − decision mark). It is a gain if oil rose, but those barrels stayed exposed either way.' },
  execution: { term: 'Execution price gap', source: 'TT post-trade TCA (arrival price, fill level)', url: 'https://tradingtechnologies.com/tca/tt-tca/post-trade-tca/',
    text: 'For each fill: contracts × 1,000 bbl × (fill price − reference mark when that child order arrived). Selling below the arrival mark is a loss. The reference mark is a model value, not a guaranteed executable price.' },
  twap: { term: 'TWAP-style', source: 'IBKR TWAP description', url: 'https://www.interactivebrokers.com/support/faq/content/time-weighted-average-price-twap-289689892',
    text: 'Splits the target into up to five equal-size IOC slices at evenly spaced times before the deadline. In this model an expired slice is not retried, so the hedge can finish incomplete. A simplified schedule, not an institutional algorithm.' },
  shortfall: { term: 'Implementation shortfall (this model)', source: 'CFA curriculum, Trade Strategy and Execution', url: 'https://www.cfasocietykorea.org/wp-content/uploads/2020/07/CPD_2020-Program-Curriculum-Changes.pdf',
    text: 'Net P&L of a paper hedge of all target contracts at the decision mark with no fees, minus actual net P&L. Positive means worse than the paper benchmark; it can be negative. The paper hedge is a benchmark, not an achievable quote.' },
  basis: { term: 'Basis risk', source: 'CME energy basis risk context', url: 'https://www.cmegroup.com/education/courses/introduction-to-energy/introduction-to-refined-products/a-look-into-the-refining-process',
    text: 'Real physical and futures prices can diverge, so a futures hedge may not offset the inventory exactly. This model holds basis constant, so the basis component is always $0.00. That is a model limitation, not evidence that real basis risk is zero.' },
};
export type Term = keyof typeof glossary;

export type Step = { id: string; label: string; change: number; start: number; end: number };
// Input: signed deltas in accounting order, server net delta | Action: cumulative waterfall from $0 on a common scale including 0, every running sum and the total | Output: steps, scale, reconciliation
export function waterfall(rows: { id: string; label: string; change: number }[], total: number) {
  const steps: Step[] = [];
  let sum = 0;
  for (const row of rows) {
    if (row.change === 0) continue;
    steps.push({ ...row, start: sum, end: sum + row.change });
    sum += row.change;
  }
  const values = [0, total, ...steps.map((step) => step.end)];
  return { steps, zero: rows.filter((row) => row.change === 0), min: Math.min(...values), max: Math.max(...values), sum, reconciles: sum === total };
}

// impact holds the worked equation, one line per step.
export type Finding = { cause: string; observed: string[]; impact: string[] };

// Input: run, contribution, focused decision | Action: deterministic cause → observed execution → impact from ledger inputs and trace | Output: finding text
export function finding(run: Run, row: Contribution, decision?: Decision): Finding {
  const amount = signed(row.signed_cents);
  const move = run.terminal_mark_ticks - run.initial_mark_ticks;
  const marks = `${money(run.initial_mark_ticks)} decision mark → ${money(run.terminal_mark_ticks)} deadline mark`;
  const fills = run.fills;
  const filled = run.filled_contracts;
  const inputs = row.formula_inputs as Record<string, number>;
  switch (row.id) {
    case 'incomplete_hedge_pnl': {
      const open = run.unfilled_contracts;
      const expiries = run.events.filter((event) => event.kind === 'ioc_expire');
      const emptyBook = (id: string) => run.decisions.find((item) => item.decision_id === id)?.book.best_bid_ticks === null;
      const sum = (items: typeof expiries) => items.reduce((total, event) => total + event.unfilled_qty, 0);
      const noBid = sum(expiries.filter((event) => event.reason === 'empty_or_exhausted' && emptyBook(event.decision_id)));
      const exhausted = sum(expiries.filter((event) => event.reason === 'empty_or_exhausted' && !emptyBook(event.decision_id)));
      const bounded = sum(expiries.filter((event) => event.reason === 'price_bound'));
      const skipped = run.decisions.filter((item) => item.reason === 'no_bid').length;
      const capped = run.decisions.filter((item) => item.reason === 'liquidity_cap').length;
      const unsubmitted = open - noBid - exhausted - bounded;
      const causes = [
        noBid && `${plural(noBid, 'contract')} of IOC sell expired unfilled because the bid side was empty when the order arrived.`,
        exhausted && `${plural(exhausted, 'contract')} of IOC remainder expired after the visible bids were exhausted.`,
        bounded && `${plural(bounded, 'contract')} of IOC remainder expired because the remaining bids were beyond the order's price limit.`,
        skipped && `${plural(skipped, 'decision')} skipped because no bid was visible.`,
        capped && `The visible-depth cap reduced order size at ${plural(capped, 'decision')}.`,
        unsubmitted > 0 && `${plural(unsubmitted, 'contract')} ${unsubmitted === 1 ? 'was' : 'were'} never submitted before the ${clock(run.deadline_ns)} deadline.`,
      ].filter(Boolean) as string[];
      const observed = [`Full hedge: target ${run.intended_contracts} CL → executed ${filled} CL → unfilled ${open} CL.`];
      if (decision) observed.push(childSummary(run, decision));
      if (!open) return { cause: 'The full intended hedge executed, so no target barrels were left open.', observed, impact: [`0 unfilled CL → ${amount}`] };
      const barrels = open * 1000;
      const tail = row.signed_cents > 0 ? ' This is a gain from the price move, yet those barrels stayed exposed to it.'
        : row.signed_cents === 0 ? ' The mark did not change, yet those barrels stayed exposed.' : '';
      return { cause: causes.join(' ') + tail, observed, impact: [
        `${open} unfilled CL × 1,000 bbl/CL = ${number(barrels)} unhedged target barrels`,
        `${number(barrels)} bbl × ${perBarrel(move)} (${money(run.terminal_mark_ticks)} deadline − ${money(run.initial_mark_ticks)} decision) = ${amount}`,
      ] };
    }
    case 'execution_price_pnl': {
      if (!fills.length) return { cause: 'No contracts filled, so there is no execution price gap.', observed: ['No fills recorded.'], impact: [amount] };
      const gaps = new Set(fills.map((fill) => fill.fill_price_ticks - fill.arrival_mark_ticks));
      const verb = row.signed_cents < 0 ? 'below' : row.signed_cents > 0 ? 'above' : 'at';
      const observed = fills.length <= 3
        ? fills.map((fill) => `${clock(fill.time_ns)}: ${plural(fill.fill_qty, 'contract')} filled at ${money(fill.fill_price_ticks)} against a ${money(fill.arrival_mark_ticks)} arrival mark.`)
        : [`${plural(fills.length, 'fill event')} executed ${plural(filled, 'contract')}.`];
      const impact = [gaps.size === 1
        ? `${filled} CL × 1,000 bbl × ${perBarrel([...gaps][0])} = ${amount}`
        : `Sum over ${plural(fills.length, 'fill')} of contracts × 1,000 bbl × (fill price − arrival mark) = ${amount}`];
      return { cause: `Sell fills executed ${verb} the reference mark at child-order arrival, at the resting bid prices.`, observed, impact };
    }
    case 'timing_pnl': {
      if (!fills.length) return { cause: 'No contracts filled, so arrival timing had no effect.', observed: ['No fills recorded.'], impact: [amount] };
      const late = fills.filter((fill) => fill.arrival_mark_ticks !== run.initial_mark_ticks);
      const observed = late.length
        ? late.slice(0, 3).map((fill) => `${clock(fill.time_ns)}: ${plural(fill.fill_qty, 'contract')} arrived at a ${money(fill.arrival_mark_ticks)} mark.`)
        : [`All ${plural(filled, 'filled contract')} arrived at the ${money(run.initial_mark_ticks)} decision mark.`];
      const cause = late.length ? `Some child orders arrived after the reference mark had moved from the ${money(run.initial_mark_ticks)} decision mark.`
        : 'Every filled child order arrived before the reference mark moved.';
      return { cause, observed, impact: [`Sum of filled contracts × 1,000 bbl × (arrival mark − decision mark) = ${amount}`] };
    }
    case 'planned_exposure_pnl': {
      const open = inputs.inventory_barrels - inputs.target_contracts * 1000;
      const cause = open > 0 ? `The target covers ${number(inputs.target_contracts * 1000)} of ${number(inputs.inventory_barrels)} barrels, so ${number(open)} barrels were deliberately left outside the hedge.`
        : `The target covers all ${number(inputs.inventory_barrels)} barrels, so none were deliberately left unhedged.`;
      return { cause, observed: [`Reference mark: ${marks}.`], impact: [
        `${number(inputs.inventory_barrels)} bbl inventory − ${number(inputs.target_contracts)} CL × 1,000 bbl/CL = ${number(open)} bbl outside the target`,
        `${number(open)} bbl × ${perBarrel(move)} = ${amount}`,
      ] };
    }
    case 'fee_pnl':
      return { cause: inputs.fee_per_contract_cents ? 'The configured fee applies to each filled contract.' : 'No fee is configured.',
        observed: [`${plural(filled, 'filled contract')}.`], impact: [`−(${filled} CL × ${money(inputs.fee_per_contract_cents)}) = ${amount}`] };
    case 'basis_pnl':
      return { cause: 'The model holds the spot-to-futures basis constant, so basis cannot change the result.',
        observed: [`Basis ${plural(inputs.start_basis_ticks, 'tick')} at the start and the deadline.`],
        impact: [`${number(inputs.inventory_barrels)} bbl × (${perBarrel(inputs.terminal_basis_ticks)} − ${perBarrel(inputs.start_basis_ticks)}) basis change = ${amount}`] };
  }
}

// Input: run, decision | Action: summarise one child order from its own fills and expiry | Output: sentence
export function childSummary(run: Run, decision: Decision): string {
  if (decision.planned_qty === 0) return `Decision at ${clock(decision.time_ns)}: no order, because no bid was visible.`;
  const done = run.fills.filter((fill) => fill.decision_id === decision.decision_id).reduce((sum, fill) => sum + fill.fill_qty, 0);
  const expired = run.events.reduce((sum, event) => sum + (event.kind === 'ioc_expire' && event.decision_id === decision.decision_id ? event.unfilled_qty : 0), 0);
  return `Child order at ${clock(decision.time_ns)}: requested ${decision.planned_qty} CL with ${decision.observed_bid_depth} CL bid visible → filled ${done} CL → ${expired} CL IOC remainder expired.`;
}

// Input: branch result | Action: sign-aware description of net and exposure changes without a recommendation | Output: sentence
export function branchSummary(result: BranchResult): string {
  const net = result.net_pnl_delta_cents;
  const exposure = result.remaining_exposure_delta_barrels;
  const pnl = net === 0 ? 'the same net marked P&L' : `${money(Math.abs(net))} ${net > 0 ? 'higher' : 'lower'} net marked P&L`;
  const risk = exposure === 0 ? 'the same residual exposure' : `${number(Math.abs(exposure))} ${exposure > 0 ? 'more' : 'fewer'} residual barrels`;
  const mixed = (net > 0 && exposure > 0) || (net < 0 && exposure < 0)
    ? ' This is a trade-off: one measure improved while the other worsened.'
    : net < 0 || exposure > 0 ? ' The alternative is worse in this run; one scenario is not a general ranking of strategies.'
      : net > 0 || exposure < 0 ? ' The alternative is better in this run; one scenario is not a general ranking of strategies.' : '';
  return `${policyLabel[result.alternative.policy]} produced ${pnl} and ${risk} than the original ${policyLabel[result.original.policy]} run.${mixed}`;
}
