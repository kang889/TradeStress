import { useEffect, useRef, useState } from 'react';
import type { Checkpoint, Comparison, Decision, Run } from './api/schema';
import { Charts } from './Charts';
import { Diagnosis } from './Diagnosis';
import { OrderBook } from './OrderBook';
import { clock, money, number, percent, policyDescription, policyLabel, scenarioLabel, second, signed, snapshotAt, tone } from './format';

export function Workspace({ comparison, selected, onSelect, rewind }: {
  comparison: Comparison; selected: Run['policy']; onSelect: (value: Run['policy']) => void;
  rewind: (point: Checkpoint) => void;
}) {
  const run = comparison.runs.find((item) => item.policy === selected) ?? comparison.runs[0];
  const [cursor, setCursor] = useState(run.decision_time_ns);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(10);
  const [decision, setDecision] = useState<Decision>();
  const timeline = useRef<HTMLHeadingElement>(null);
  const deadline = run.deadline_ns;
  const live = playing && cursor < deadline;
  const snapshot = snapshotAt(run, cursor);

  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => setCursor((time) => Math.min(time + speed * second, deadline)), 1000);
    return () => window.clearInterval(timer);
  }, [live, speed, deadline]);

  function seek(time: number) {
    setPlaying(false);
    setDecision(undefined);
    setCursor(time);
  }
  function selectDecision(item: Decision) {
    seek(item.time_ns);
    setDecision(item);
  }
  const step = (direction: number) => {
    const next = direction > 0 ? run.decisions.find((item) => item.time_ns > cursor) :
      run.decisions.findLast((item) => item.time_ns < cursor);
    if (next) selectDecision(next);
  };
  const values = [
    ['Net marked P&L', signed(run.net_pnl_cents), tone(run.net_pnl_cents)],
    ['Hedge completed', `${run.filled_contracts} / ${run.intended_contracts} CL · ${percent(run.fill_rate)}`, ''],
    ['Residual exposure', `${number(run.remaining_exposure_barrels)} bbl`, ''],
    ['Implementation shortfall', signed(run.implementation_shortfall_cents), tone(-run.implementation_shortfall_cents)],
  ];
  // Input: selected run | Action: build a plain sign-aware outcome sentence from authoritative ledger fields | Output: interpretation string
  const outcome = `${policyLabel[run.policy]} completed ${run.filled_contracts} of ${run.intended_contracts} intended contracts (${percent(run.fill_rate)}), leaving ${number(run.remaining_exposure_barrels)} barrels exposed. ` +
    `Net marked P&L is ${signed(run.net_pnl_cents)} — physical ${signed(run.physical_pnl_cents)} and short futures ${signed(run.short_futures_pnl_cents)}. ` +
    (run.implementation_shortfall_cents > 0
      ? `That is ${money(run.implementation_shortfall_cents)} below the paper hedge at the common decision mark.`
      : run.implementation_shortfall_cents < 0
        ? `That is ${money(-run.implementation_shortfall_cents)} above the paper hedge at the common decision mark.`
        : 'That matches the paper hedge at the common decision mark.');

  return (
    <>
      <div className="page-intro">
        <h1 tabIndex={-1}>Compare execution strategies</h1>
        <p>WTI / CL · {comparison.fixture ? 'Golden fixture A' : scenarioLabel[comparison.scenario_config.scenario ?? 'inventory_shock']} · Seed {comparison.market_tape.seed}</p>
      </div>
      <section className="metrics" aria-label={`${policyLabel[run.policy]} final metrics at deadline`}>
        {values.map(([label, value, color]) => <div className="metric" key={label}><span>{label}</span><strong className={color}>{value}</strong></div>)}
      </section>
      <p className="outcome-line">{outcome}</p>
      <section className="panel comparison" aria-labelledby="comparison-heading">
        <div className="section-heading"><h2 id="comparison-heading">Final results at deadline</h2><span className="state">Shared external tape</span></div>
        <div className="scroll-table"><table className="policy-table" role="table">
          <thead><tr><th scope="col">Policy</th><th scope="col">Filled / target</th><th scope="col">Residual bbl</th><th scope="col">Net P&amp;L</th><th scope="col">Signed shortfall</th><th scope="col">Drawdown</th></tr></thead>
          <tbody>{comparison.runs.map((item) =>
            <tr key={item.run_id} className={item.policy === run.policy ? 'selected' : ''}>
              <th scope="row"><button type="button" aria-pressed={item.policy === run.policy} onClick={() => { onSelect(item.policy); seek(item.decision_time_ns); }}>{policyLabel[item.policy]}</button><span className="policy-note">{policyDescription[item.policy]}</span></th>
              <td data-label="Filled / target">{item.filled_contracts}/{item.intended_contracts} · {percent(item.fill_rate)}</td>
              <td data-label="Residual bbl">{number(item.remaining_exposure_barrels)}</td>
              <td data-label="Net P&L" className={tone(item.net_pnl_cents)}>{signed(item.net_pnl_cents)}</td>
              <td data-label="Signed shortfall" className={tone(-item.implementation_shortfall_cents)}>{signed(item.implementation_shortfall_cents)}</td>
              <td data-label="Drawdown">{money(item.max_drawdown_cents)}</td>
            </tr>)}</tbody>
        </table></div>
        <p className="muted">Select a policy to replay and investigate it. A positive shortfall means P&amp;L fell below the paper hedge at the common decision mark; completion percent is of the intended hedge target, not of physical inventory. Residual barrels still carry price exposure. Drawdown measures the largest fall from a prior marked P&amp;L peak.</p>
      </section>
      <div className="replay-grid">
        <section className="panel replay">
          <div className="section-heading"><h2 ref={timeline} tabIndex={-1}>{policyLabel[run.policy]} timeline</h2><span className="state">{live ? 'Playing' : cursor === deadline ? 'At deadline' : 'Paused'} · {clock(cursor)}</span></div>
          <p className="muted">The chart shows replay state at the selected time, not the final results above.</p>
          <Charts original={run} cursor={cursor} seek={seek} />
          <div className="replay-controls">
            <label className="scrubber">Elapsed simulation time
              <input type="range" min="0" max={deadline / second} step="1" value={cursor / second}
                onChange={(event) => seek(Number(event.target.value) * second)} aria-valuetext={clock(cursor)} />
            </label>
            <div className="actions">
              <button type="button" onClick={() => {
                if (cursor >= deadline) setCursor(0);
                setDecision(undefined);
                setPlaying(!live);
              }}>{live ? 'Pause' : 'Play'}</button>
              <button type="button" disabled={!run.decisions.some((item) => item.time_ns < cursor)} onClick={() => step(-1)}>Previous decision</button>
              <button type="button" disabled={!run.decisions.some((item) => item.time_ns > cursor)} onClick={() => step(1)}>Next decision</button>
              <label className="inline-label">Speed <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={1}>1×</option><option value={10}>10×</option><option value={30}>30×</option></select></label>
              <button type="button" onClick={() => seek(deadline)}>Skip to results</button>
            </div>
          </div>
        </section>
        <OrderBook book={decision?.book ?? snapshot.book} time={decision?.time_ns ?? snapshot.time_ns} preDecision={Boolean(decision)} />
      </div>
      <Diagnosis key={run.run_id} run={run} selectedDecision={decision} rewind={rewind} showTimeline={() => {
        timeline.current?.focus();
      }} selectEvent={(record) => {
        const matched = 'decision_id' in record && run.decisions.find((item) => item.decision_id === record.decision_id);
        if (matched) selectDecision(matched);
        else seek(record.time_ns);
      }} />
    </>
  );
}
