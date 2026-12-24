import { useMemo, type ReactNode } from 'react';
import type { Checkpoint, Comparison, Contribution, Decision, Run } from './api/schema';
import { OrderBook } from './OrderBook';
import { Terms, terms } from './Terms';
import { runContext } from './Workspace';
import {
  clock, direction, eventLabel, eventText, executionPrices, finding, materialContribution, money, number, percent, policyLabel, signed, tone,
  type Focus, type TraceRecord,
} from './format';

const formula = {
  planned_exposure_pnl: '(inventory barrels − target contracts × 1,000) × (deadline mark − decision mark)',
  incomplete_hedge_pnl: '(target contracts − filled contracts) × 1,000 × (deadline mark − decision mark)',
  timing_pnl: 'Σ filled contracts × 1,000 × (child arrival mark − decision mark)',
  execution_price_pnl: 'Σ filled contracts × 1,000 × (fill price − child arrival mark)',
  fee_pnl: '−filled contracts × fee per contract',
  basis_pnl: 'inventory barrels × (deadline basis − starting basis)',
};

export function Diagnosis({ comparison, run, focus, setFocus, rewind, showTimeline, sourceContext }: {
  comparison: Comparison; run: Run; focus: Focus; setFocus: (change: Partial<Focus>) => void;
  rewind: (point: Checkpoint) => void; showTimeline: () => void; sourceContext?: ReactNode;
}) {
  const evidence = useMemo(() => new Map<string, TraceRecord>(
    [...run.events, ...run.decisions, ...run.fills].map((record) => [record.event_id, record]),
  ), [run]);
  const active = run.attribution.find((row) => row.id === focus.category);
  const scale = Math.max(1, ...run.attribution.map((row) => Math.abs(row.signed_cents)));
  const related = active ? active.event_ids.flatMap((id) => evidence.get(id) ?? []).sort((x, y) => x.sequence - y.sequence) : [];
  const checkpoints = active ? run.eligible_checkpoints.filter((point) => active.checkpoint_ids.includes(point.checkpoint_id)) : [];
  // The book and fork follow the contribution's own checkpoints only; an unrelated event never changes them.
  const point = checkpoints.find((item) => item.checkpoint_id === focus.checkpointId) ?? checkpoints[0];
  const relatedDecisions = run.decisions.filter((item) => related.some((record) => record.event_id === item.event_id));
  const decision = relatedDecisions.find((item) => item.decision_id === focus.decisionId)
    ?? relatedDecisions.find((item) => item.decision_id === point?.decision_id);
  const result = active && finding(run, active, decision);

  // Input: contribution | Action: select it and reset evidence focus to its first checkpoint | Output: none
  function select(row: Contribution) {
    setFocus({ category: row.id, decisionId: undefined, eventId: undefined, checkpointId: undefined });
  }
  // Input: trace record | Action: focus its decision (if part of this contribution) and time; checkpoint changes only if eligible here | Output: none
  function inspect(record: TraceRecord) {
    const id = 'decision_id' in record ? record.decision_id : undefined;
    const ownDecision = relatedDecisions.find((item) => item.decision_id === id);
    const ownPoint = checkpoints.find((item) => item.decision_id === id);
    setFocus({
      eventId: record.event_id, cursor: ownDecision?.time_ns ?? record.time_ns, cursorDecision: ownDecision?.decision_id,
      ...(ownDecision && { decisionId: ownDecision.decision_id }), ...(ownPoint && { checkpointId: ownPoint.checkpoint_id }),
    });
  }

  return (
    <>
      <div className="page-intro">
        <h1 tabIndex={-1}>Investigate the result</h1>
        <p><strong>{policyLabel[run.policy]}</strong> ended at <strong className={tone(run.net_pnl_cents)}>{signed(run.net_pnl_cents)}</strong> net marked P&amp;L at the {clock(run.deadline_ns)} deadline, with {run.filled_contracts} of {run.intended_contracts} CL filled.</p>
        <p className="context">{runContext(comparison)} · Elapsed {clock(0)}–{clock(run.deadline_ns)} · First decision {clock(run.decision_time_ns)} · Trading period {clock(run.deadline_ns - run.decision_time_ns)}</p>
        {sourceContext}
      </div>
      <div className="diagnosis-grid">
        <section className="panel contributions" aria-labelledby="attribution-heading">
          <h2 id="attribution-heading">Why net P&amp;L is {signed(run.net_pnl_cents)}</h2>
          <p className="muted">Six signed components versus a paper hedge of all {run.intended_contracts} CL at the decision mark. Bars share one absolute scale.</p>
          {run.attribution.map((row) => <button key={row.id} type="button" className={row.signed_cents ? 'contribution' : 'contribution zero'}
            aria-pressed={active?.id === row.id} onClick={() => select(row)}>
            <span>{row.label}</span>
            <span className="mini-bar" aria-hidden="true"><i className={tone(row.signed_cents)} style={{ width: `${100 * Math.abs(row.signed_cents) / scale}%` }} /></span>
            <strong className={tone(row.signed_cents)}>{signed(row.signed_cents)}<small>{direction(row.signed_cents)}</small></strong>
          </button>)}
          <div className="contribution-total"><span>Reconciled net P&amp;L</span><strong className={tone(run.net_pnl_cents)}>{signed(run.net_pnl_cents)}</strong></div>
        </section>

        {active && result ? <section className="panel evidence" aria-labelledby="finding-heading">
          <div className="section-heading"><h2 id="finding-heading">{active.label}{active.id === materialContribution(run) && <span className="state">Largest component</span>}</h2>
            <strong className={`amount ${tone(active.signed_cents)}`}>{signed(active.signed_cents)} <small>{direction(active.signed_cents)}</small></strong></div>
          <div className="finding-grid">
            <dl className="finding" aria-label="Finding">
              <div><dt>Cause</dt><dd>{result.cause}</dd></div>
              <div><dt>Observed execution</dt><dd><Observed run={run} row={active} decision={decision} lines={result.observed} /></dd></div>
              <div><dt>Monetary impact</dt><dd><ol className="equation">{result.impact.map((line) => <li key={line}>{line}</li>)}</ol></dd></div>
            </dl>
            {decision ? <OrderBook book={decision.book} time={decision.time_ns} preDecision inline /> :
              <p className="empty-state">No order decision is linked to this component, so no pre-decision book applies.</p>}
          </div>
          <ExecutionPriceBreakdown run={run} feePerContract={comparison.scenario_config.fee_per_contract_cents ?? 0} />
          <Terms ids={terms[active.id]} />
          {point ? <div className="rewind-box">
            <label>Decision to replace
              <select value={point.checkpoint_id} onChange={(event) => {
                const next = checkpoints.find((item) => item.checkpoint_id === event.target.value)!;
                setFocus({ checkpointId: next.checkpoint_id, decisionId: next.decision_id, cursor: next.time_ns, cursorDecision: next.decision_id });
              }}>
                {checkpoints.map((item) => <option key={item.checkpoint_id} value={item.checkpoint_id}>{clock(item.time_ns)} · {item.prior_filled_contracts} CL filled before, {item.remaining_contracts} CL remaining</option>)}
              </select>
            </label>
            <button type="button" className="primary" onClick={() => rewind(point)}>Rewind &amp; test another strategy</button>
            <p className="muted">Replays from just before the {clock(point.time_ns)} decision with the same market tape and the {plural(point.prior_filled_contracts)} already filled.</p>
          </div> : <p className="empty-state">{run.eligible_checkpoints.length === 0
            ? 'This run has no eligible pre-decision checkpoint, so there is no decision to replace.'
            : 'This component is not linked to an order decision, so it has no rewind point. Components linked to a decision offer one.'}</p>}

          <details>
            <summary>Recorded events ({related.length})</summary>
            {related.length ? <div className="scroll-table evidence-table"><table>
              <thead><tr><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Observation</th></tr></thead>
              <tbody>{related.map((record) =>
                <tr key={record.event_id} className={record.event_id === focus.eventId ? 'selected' : ''}>
                  <td>{clock(record.time_ns)}</td>
                  <td><button type="button" className="text-button" onClick={() => inspect(record)}>{eventLabel(record)}</button> <code>{record.event_id}</code></td>
                  <td>{eventText(record)}</td></tr>)}</tbody>
            </table></div> : <p className="muted">No execution records contributed to this amount.</p>}
            <button type="button" className="text-button" onClick={showTimeline}>Open the selected time in market replay</button>
          </details>
          <details>
            <summary>Calculation inputs</summary>
            <p className="formula">{formula[active.id]}</p>
            <dl className="formula-inputs">
              {Object.entries(active.formula_inputs).filter(([, value]) => typeof value === 'number').map(([name, value]) =>
                <div key={name}><dt>{name.replaceAll('_', ' ')}</dt><dd>{number(value as number)}</dd></div>)}
            </dl>
            {Array.isArray(active.formula_inputs.fills) && active.formula_inputs.fills.length > 0 &&
              <div className="scroll-table"><table><thead><tr><th scope="col">Fill</th><th scope="col">Arrival (ticks)</th><th scope="col">Execution (ticks)</th><th scope="col">Contracts</th></tr></thead>
                <tbody>{active.formula_inputs.fills.map((fill) => <tr key={fill.fill_id}><td><code>{fill.fill_id}</code></td><td>{fill.arrival_ticks}</td><td>{fill.execution_ticks}</td><td>{fill.qty_contracts}</td></tr>)}</tbody></table></div>}
            <p className="muted">Ledger note: {active.explanation}</p>
          </details>
        </section> : <section className="panel evidence"><h2>No contribution to explain</h2>
          <p className="empty-state">All six components are $0.00, so the result equals the paper hedge. Select a component to see its inputs.</p>
          <ExecutionPriceBreakdown run={run} feePerContract={comparison.scenario_config.fee_per_contract_cents ?? 0} />
        </section>}
      </div>
    </>
  );
}

function ExecutionPriceBreakdown({ run, feePerContract }: { run: Run; feePerContract: number }) {
  const prices = executionPrices(run);
  const timing = run.attribution.find((row) => row.id === 'timing_pnl')!.signed_cents;
  const gap = run.attribution.find((row) => row.id === 'execution_price_pnl')!.signed_cents;
  const fees = run.attribution.find((row) => row.id === 'fee_pnl')!.signed_cents;
  const versus = (value: number) => value > 0 ? 'above' : value < 0 ? 'below' : 'equal to';
  return <section className="price-breakdown" aria-labelledby="price-breakdown-heading">
    <h3 id="price-breakdown-heading">Execution price breakdown</h3>
    <p className="muted">USD per barrel · {number(run.filled_contracts)} of {number(run.intended_contracts)} target CL filled. Reference marks are model benchmarks. The selling price comes from futures fills.</p>
    <dl className="execution-prices">
      <div><dt>Decision reference</dt><dd>{money(run.initial_mark_ticks)}</dd></div>
      <div><dt>Arrival reference · fill-weighted average</dt><dd>{prices.arrival}</dd></div>
      <div><dt>Futures selling price · fill-weighted average</dt><dd>{prices.sale}</dd></div>
      <div><dt>Deadline reference</dt><dd>{money(run.terminal_mark_ticks)}</dd></div>
    </dl>
    <div className="price-impacts">
      <p><strong>Timing {signed(timing)}</strong>{run.filled_contracts > 0 && ` · Average arrival reference ${versus(timing)} decision reference.`}</p>
      <p><strong>Execution gap {signed(gap)}</strong>{run.filled_contracts > 0 && ` · Average sale ${versus(gap)} arrival reference.`}</p>
      {run.filled_contracts === 0 && <p className="muted">No fills to contribute timing or execution P&amp;L.</p>}
    </div>
    <p>Physical inventory {signed(run.physical_pnl_cents)} + short futures {signed(run.short_futures_pnl_cents)} + fees {signed(fees)} = <strong>net {signed(run.net_pnl_cents)}</strong>.</p>
    <p className="muted">Short futures are marked from their sale prices to the deadline reference. The physical inventory remains held. {feePerContract ? `Fee ${money(feePerContract)} per filled CL.` : 'No fee configured.'}</p>
  </section>;
}

const plural = (count: number) => `${count} contract${count === 1 ? '' : 's'}`;

// Input: part, whole, caption, legend words | Action: proportional bar with exact numbers in the caption; undefined share labelled | Output: figure
export function QuantityBar({ part, whole, caption, done, rest }: {
  part: number; whole: number; caption: string; done: string; rest: string;
}) {
  const share = whole > 0 ? part / whole : undefined;
  return <figure className="quantity">
    <figcaption>{caption}</figcaption>
    <div className="quantity-row">
      <span className="quantity-bar" aria-hidden="true"><i style={{ width: `${100 * (share ?? 0)}%` }} /></span>
      <strong>{share === undefined ? 'Share not applicable' : `${percent(share)} ${done}`}</strong>
    </div>
    <div className="quantity-legend" aria-hidden="true"><span><b className="swatch done" />{done}</span><span><b className="swatch rest" />{rest}</span></div>
  </figure>;
}

// Input: run, contribution, decision, observed lines | Action: mechanism-specific evidence visual from recorded values | Output: elements
function Observed({ run, row, decision, lines }: { run: Run; row: Contribution; decision?: Decision; lines: string[] }) {
  const inputs = row.formula_inputs as Record<string, number>;
  if (row.id === 'incomplete_hedge_pnl') {
    const child = decision && decision.planned_qty > 0 ? {
      done: run.fills.filter((fill) => fill.decision_id === decision.decision_id).reduce((sum, fill) => sum + fill.fill_qty, 0),
      asked: decision.planned_qty,
    } : undefined;
    return <>
      <QuantityBar part={run.filled_contracts} whole={run.intended_contracts} done="filled" rest="unfilled" caption={lines[0]} />
      {child ? <QuantityBar part={child.done} whole={child.asked} done="filled" rest="IOC remainder" caption={lines[1]} />
        : lines[1] && <p>{lines[1]}</p>}
    </>;
  }
  if (row.id === 'planned_exposure_pnl') {
    const target = Math.min(inputs.target_contracts * 1000, inputs.inventory_barrels);
    return <><QuantityBar part={target} whole={inputs.inventory_barrels} done="in target" rest="outside target"
      caption={`Inventory ${number(inputs.inventory_barrels)} bbl; target ${number(inputs.target_contracts)} CL = ${number(target)} bbl.`} />
      <p>{lines[0]}</p></>;
  }
  if ((row.id === 'timing_pnl' || row.id === 'execution_price_pnl') && run.fills.length) {
    const timing = row.id === 'timing_pnl';
    const shown = run.fills.slice(0, 3);
    return <div className="scroll-table" role="region" aria-label="Fill prices" tabIndex={0}><table className="price-rows">
      <thead><tr><th scope="col">Fill</th><th scope="col">CL</th><th scope="col">{timing ? 'Decision mark' : 'Arrival mark'}</th>
        <th scope="col">{timing ? 'Arrival mark' : 'Fill price'}</th><th scope="col">Change $/bbl</th></tr></thead>
      <tbody>{shown.map((fill) => {
        const from = timing ? run.initial_mark_ticks : fill.arrival_mark_ticks;
        const to = timing ? fill.arrival_mark_ticks : fill.fill_price_ticks;
        return <tr key={fill.fill_id}><td>{clock(fill.time_ns)}</td><td>{fill.fill_qty}</td><td>{money(from)}</td><td>{money(to)}</td>
          <td className={tone(to - from)}>{signed(to - from)}</td></tr>;
      })}</tbody>
      {run.fills.length > shown.length && <tfoot><tr><td colSpan={5}>{run.fills.length - shown.length} more fills in Calculation inputs.</td></tr></tfoot>}
    </table></div>;
  }
  return <>{lines.map((line) => <p key={line}>{line}</p>)}</>;
}
