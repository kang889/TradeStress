import { useMemo, useState } from 'react';
import type { Checkpoint, Contribution, Decision, Run } from './api/schema';
import { OrderBook } from './OrderBook';
import { clock, money, number, signed, tone } from './format';

type TraceRecord = Run['events'][number] | Run['fills'][number] | Decision;

const formula = {
  planned_exposure_pnl: '(inventory barrels − intended contracts × 1,000) × (terminal mark − decision mark)',
  incomplete_hedge_pnl: '(intended contracts − filled contracts) × 1,000 × (terminal mark − decision mark)',
  timing_pnl: 'Σ filled contracts × 1,000 × (child arrival mark − decision mark)',
  execution_price_pnl: 'Σ filled contracts × 1,000 × (fill price − child arrival mark)',
  fee_pnl: '−filled contracts × fee per contract',
  basis_pnl: 'inventory barrels × (terminal basis − starting basis)',
};

function evidenceText(record: TraceRecord): string {
  switch (record.kind) {
    case 'child_decision':
      return `${number(record.planned_qty)} requested · ${number(record.observed_bid_depth)} bid depth · ${record.limit_ticks === null ? 'market IOC' : `limit ${money(record.limit_ticks)}`} · ${record.reason.replaceAll('_', ' ')}`;
    case 'fill':
      return `${record.fill_qty} contracts at ${money(record.fill_price_ticks)} · child #${record.child_order_id} · resting #${record.resting_order_id} · depth ${record.depth_before} → ${record.depth_after}`;
    case 'submit':
      return `Child #${record.child_order_id} · ${record.requested_qty} sell contracts · ${record.limit_ticks === null ? 'market IOC' : `limit ${money(record.limit_ticks)}`}`;
    case 'ioc_expire':
      return `Child #${record.child_order_id} · ${record.unfilled_qty} expired · ${record.reason === 'price_bound' ? 'remaining bids outside limit' : 'available bids exhausted'}`;
    case 'background_add':
      return `Resting order #${record.order_id} · ${record.qty} at ${money(record.limit_ticks)}`;
    case 'reference_update':
      return `WTI reference ${money(record.prior_mark_ticks)} → ${money(record.mark_ticks)}`;
    case 'terminal':
      return `Terminal reference ${money(record.mark_ticks)} · ${record.unfilled_contracts} unfilled`;
  }
}

export function Diagnosis({ run, selectedDecision, selectEvent, rewind, showTimeline }: {
  run: Run; selectedDecision?: Decision; selectEvent: (record: TraceRecord) => void;
  rewind: (point: Checkpoint) => void; showTimeline: () => void;
}) {
  const [category, setCategory] = useState<Contribution['id']>('incomplete_hedge_pnl');
  const active = run.attribution.find((row) => row.id === category) ?? run.attribution[0];
  const scale = Math.max(1, ...run.attribution.map((row) => Math.abs(row.signed_cents)));
  const evidence = useMemo(() => new Map<string, TraceRecord>(
    [...run.events, ...run.decisions, ...run.fills].map((record) => [record.event_id, record]),
  ), [run]);
  const related = active.event_ids.flatMap((id) => {
    const record = evidence.get(id);
    return record ? [record] : [];
  }).sort((x, y) => x.sequence - y.sequence);
  const checkpoints = run.eligible_checkpoints.filter((point) => active.checkpoint_ids.includes(point.checkpoint_id));
  const selected = checkpoints.find((item) => item.decision_id === selectedDecision?.decision_id) ?? checkpoints[0];
  const visibleDecision = selectedDecision ?? run.decisions.find((item) => item.decision_id === selected?.decision_id);

  function inspect(row: Contribution) {
    setCategory(row.id);
    const point = run.eligible_checkpoints.find((item) => row.checkpoint_ids.includes(item.checkpoint_id));
    const decision = point && evidence.get(point.decision_id);
    if (decision) selectEvent(decision);
  }

  return (
    <section className="diagnosis" aria-labelledby="diagnosis-heading">
      <div className="page-intro compact">
        <h2 id="diagnosis-heading">Investigate the result</h2>
        <p>Signed contributions add up to marked net P&amp;L. Select one to inspect its calculation and underlying events, then rewind to test another strategy.</p>
      </div>
      <div className="diagnosis-grid">
        <section className="panel contributions" aria-label="Signed P&L contributions">
          <div className="contribution-head"><span>Contribution</span><span>USD</span></div>
          {run.attribution.map((row) => <button key={row.id} type="button" className="contribution" aria-pressed={active.id === row.id}
            onClick={() => inspect(row)}>
            <span>{row.label}</span>
            <span className="mini-bar" aria-hidden="true"><i className={tone(row.signed_cents)} style={{ width: `${100 * Math.abs(row.signed_cents) / scale}%` }} /></span>
            <strong className={tone(row.signed_cents)}>{signed(row.signed_cents)}</strong>
          </button>)}
          <div className="contribution-total"><span>Reconciled net P&amp;L</span><strong className={tone(run.net_pnl_cents)}>{signed(run.net_pnl_cents)}</strong></div>
        </section>
        <section className="panel evidence" aria-label="Contribution evidence">
          <div className="section-heading"><h3>{active.label}</h3><strong className={tone(active.signed_cents)}>{signed(active.signed_cents)}</strong></div>
          <p>{active.explanation}</p>
          <p className="formula">{formula[active.id]}</p>
          <dl className="formula-inputs">
            {Object.entries(active.formula_inputs).filter(([, value]) => typeof value === 'number').map(([name, value]) =>
              <div key={name}><dt>{name.replaceAll('_', ' ')}</dt><dd>{number(value as number)}</dd></div>)}
          </dl>
          {Array.isArray(active.formula_inputs.fills) && active.formula_inputs.fills.length > 0 && <details>
            <summary>Per-fill calculation inputs ({active.formula_inputs.fills.length})</summary>
            <div className="scroll-table"><table><thead><tr><th scope="col">Fill</th><th scope="col">Arrival (ticks)</th><th scope="col">Execution (ticks)</th><th scope="col">Contracts</th></tr></thead>
              <tbody>{active.formula_inputs.fills.map((fill) => <tr key={fill.fill_id}><td>{fill.fill_id}</td><td>{fill.arrival_ticks}</td><td>{fill.execution_ticks}</td><td>{fill.qty_contracts}</td></tr>)}</tbody></table></div>
          </details>}
          {related.length > 0 ? <details open key={active.id}>
            <summary>Recorded evidence ({related.length} events)</summary>
            <div className="scroll-table evidence-table"><table>
              <thead><tr><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Observation</th></tr></thead>
              <tbody>{related.map((record) =>
                <tr key={record.event_id}><td>{clock(record.time_ns)}</td><td><button type="button" className="text-button" onClick={() => selectEvent(record)}>{record.event_id}</button></td><td>{evidenceText(record)}</td></tr>)}</tbody>
            </table></div>
          </details> : <p className="muted">No execution records contributed to this amount.</p>}
          {visibleDecision && <div className="evidence-book">
            <p role="status" className="muted">Showing {visibleDecision.decision_id} at {clock(visibleDecision.time_ns)}.</p>
            <OrderBook book={visibleDecision.book} time={visibleDecision.time_ns} preDecision inline />
            <button type="button" className="text-button" onClick={() => {
              selectEvent(visibleDecision);
              showTimeline();
            }}>Show this decision on the timeline</button>
          </div>}
          {selected ? <div className="rewind-box">
            <label>Pre-decision checkpoint
              <select value={selected.checkpoint_id} onChange={(event) => {
                const point = checkpoints.find((item) => item.checkpoint_id === event.target.value);
                const decision = point && evidence.get(point.decision_id);
                if (decision) selectEvent(decision);
              }}>
                {checkpoints.map((point) => <option key={point.checkpoint_id} value={point.checkpoint_id}>{clock(point.time_ns)} · {point.decision_id}</option>)}
              </select>
            </label>
            <p className="muted">Replace {selected.decision_id} and later strategy decisions. Keep {selected.prior_filled_contracts} completed contracts, the book queues, and the entire market tape.</p>
            <button type="button" className="primary" onClick={() => rewind(selected)}>Rewind &amp; test another strategy</button>
          </div> : <p className="muted">This contribution has no eligible pre-decision checkpoint.</p>}
        </section>
      </div>
    </section>
  );
}
