import { useEffect, useState } from 'react';
import type { Comparison, Decision, Run } from './api/schema';
import { Charts } from './Charts';
import { OrderBook } from './OrderBook';
import { Terms } from './Terms';
import {
  clock, money, number, percent, policyDescription, policyLabel, scenarioLabel, second, signed, stateAt, tone,
  type Focus, type Policy,
} from './format';

// Input: comparison | Action: one-line run identity shared by Compare, Investigate and Replay | Output: text
export function runContext(comparison: Comparison, run: Run) {
  const market = comparison.fixture ? 'Example: Golden A fixture' : scenarioLabel[comparison.scenario_config.scenario ?? 'inventory_shock'];
  return `WTI / CL · ${market} · seed ${comparison.market_tape.seed} · decision ${clock(run.decision_time_ns)} · deadline ${clock(run.deadline_ns)}`;
}

export function Workspace({ comparison, selected, onSelect, focus, setFocus, investigate }: {
  comparison: Comparison; selected: Policy; onSelect: (value: Policy) => void;
  focus: Focus; setFocus: (change: Partial<Focus>) => void; investigate: () => void;
}) {
  const run = comparison.runs.find((item) => item.policy === selected) ?? comparison.runs[0];
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(10);
  const deadline = run.deadline_ns;
  const cursor = focus.cursor;
  const live = playing && cursor < deadline;
  const now = stateAt(run, cursor, focus.cursorDecision);

  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => setFocus({ cursor: Math.min(cursor + speed * second, deadline), cursorDecision: undefined }), 1000);
    return () => window.clearInterval(timer);
  }, [live, speed, deadline, cursor, setFocus]);

  // Input: time, optional decision | Action: move the selected-time cursor; a decision pins the pre-decision state | Output: none
  function seek(time: number, decision?: Decision) {
    setPlaying(false);
    setFocus({ cursor: time, cursorDecision: decision?.decision_id });
  }
  const step = (forward: boolean) => {
    const next = forward ? run.decisions.find((item) => item.time_ns > cursor) : run.decisions.findLast((item) => item.time_ns < cursor);
    if (next) seek(next.time_ns, next);
  };
  const fees = run.attribution.find((row) => row.id === 'fee_pnl')?.signed_cents ?? 0;
  const shortfall = run.implementation_shortfall_cents;

  return (
    <>
      <div className="page-intro">
        <h1 tabIndex={-1}>Compare execution strategies</h1>
        <p>{runContext(comparison, run)}</p>
      </div>
      <section className="panel outcome" aria-labelledby="outcome-heading">
        <div className="section-heading"><h2 id="outcome-heading">{policyLabel[run.policy]}: final results at deadline {clock(deadline)}</h2></div>
        <div className="metrics" role="group" aria-label={`${policyLabel[run.policy]} final metrics at deadline`}>
          <div className="metric"><span>Net marked P&amp;L</span><strong className={tone(run.net_pnl_cents)}>{signed(run.net_pnl_cents)}</strong></div>
          <div className="metric"><span>Hedge completed</span><strong>{run.filled_contracts} / {run.intended_contracts} CL · {percent(run.fill_rate)}</strong></div>
          <div className="metric"><span>Residual exposure</span><strong>{number(run.remaining_exposure_barrels)} bbl</strong></div>
          <div className="metric"><span>Implementation shortfall</span><strong className={tone(-shortfall)}>{signed(shortfall)}</strong></div>
        </div>
        <p className="outcome-line">
          Physical inventory {signed(run.physical_pnl_cents)} + short futures {signed(run.short_futures_pnl_cents)}{fees ? ` + fees ${signed(fees)}` : ''} = net {signed(run.net_pnl_cents)}.{' '}
          {shortfall > 0 ? `${money(shortfall)} below` : shortfall < 0 ? `${money(-shortfall)} above` : 'Equal to'} the paper hedge of all {run.intended_contracts} CL at the decision mark.
          {' '}{number(run.remaining_exposure_barrels)} barrels are still exposed to price moves.
        </p>
      </section>

      <section className="panel comparison" aria-labelledby="comparison-heading">
        <div className="section-heading"><h2 id="comparison-heading">All strategies on the same market tape</h2></div>
        <div className="scroll-table"><table className="policy-table">
          <caption className="visually-hidden">Final results at deadline for each strategy</caption>
          <thead><tr><th scope="col">Strategy</th><th scope="col">Hedge completed</th><th scope="col">Residual exposure</th><th scope="col">Net P&amp;L</th><th scope="col">Shortfall</th><th scope="col">Max drawdown</th></tr></thead>
          <tbody>{comparison.runs.map((item) =>
            <tr key={item.run_id} className={item.policy === run.policy ? 'selected' : ''}>
              <th scope="row"><button type="button" aria-pressed={item.policy === run.policy} onClick={() => { onSelect(item.policy); setPlaying(false); }}>{policyLabel[item.policy]}</button><span className="policy-note">{policyDescription[item.policy]}</span></th>
              <td data-label="Hedge completed"><span className="completion"><span className="bar" aria-hidden="true"><i style={{ width: `${100 * item.fill_rate}%` }} /></span>{item.filled_contracts}/{item.intended_contracts} CL · {percent(item.fill_rate)}</span></td>
              <td data-label="Residual exposure">{number(item.remaining_exposure_barrels)} bbl</td>
              <td data-label="Net P&L" className={tone(item.net_pnl_cents)}>{signed(item.net_pnl_cents)}</td>
              <td data-label="Shortfall" className={tone(-item.implementation_shortfall_cents)}>{signed(item.implementation_shortfall_cents)}</td>
              <td data-label="Max drawdown">{money(item.max_drawdown_cents)}</td>
            </tr>)}</tbody>
        </table></div>
        <p className="muted">Shortfall is the paper hedge at the decision mark minus actual P&amp;L; positive means worse. Hedge completed is a share of the target, not of inventory.</p>
        <Terms ids={['hedge', 'ioc', 'twap', 'shortfall']} />
        <div className="next-action">
          <button type="button" className="primary" onClick={investigate}>Investigate {policyLabel[run.policy]}</button>
          <span className="muted">See which execution events produced this result.</span>
        </div>
      </section>

      <section className="panel market-replay" aria-labelledby="timeline-heading">
        <div className="section-heading">
          <h2 id="timeline-heading" tabIndex={-1}>Market replay: {policyLabel[run.policy]} at selected time</h2>
          <span className="state">{live ? 'Playing' : cursor === deadline ? 'At deadline' : 'Paused'} · {clock(cursor)}</span>
        </div>
        <div className="replay-grid">
          <div>
            <dl className="selected-state" aria-label={`Replay state at ${clock(cursor)}`}>
              <div><dt>Time</dt><dd>{clock(now.snapshot.time_ns)} · {now.decision ? 'before the order decision' : 'after events this second'}</dd></div>
              <div><dt>WTI reference</dt><dd>{money(now.snapshot.mark_ticks)}/bbl</dd></div>
              <div><dt>Hedge executed so far</dt><dd>{now.snapshot.filled_contracts} / {run.intended_contracts} CL</dd></div>
              <div><dt>Exposure so far</dt><dd>{number(now.residual)} bbl</dd></div>
              <div><dt>Net P&amp;L so far</dt><dd className={tone(now.pnl ?? 0)}>{now.pnl === undefined ? `Starts at ${clock(run.decision_time_ns)}` : signed(now.pnl)}</dd></div>
            </dl>
            <Charts original={run} cursor={cursor} seek={(time) => seek(time)} />
            <label className="scrubber">Elapsed simulation time
              <input type="range" min="0" max={deadline / second} step="1" value={cursor / second}
                onChange={(event) => seek(Number(event.target.value) * second)} aria-valuetext={clock(cursor)} />
            </label>
            <div className="actions">
              <button type="button" onClick={() => {
                if (cursor >= deadline) setFocus({ cursor: 0, cursorDecision: undefined });
                setPlaying(!live);
              }}>{live ? 'Pause' : 'Play'}</button>
              <button type="button" disabled={!run.decisions.some((item) => item.time_ns < cursor)} onClick={() => step(false)}>Previous decision</button>
              <button type="button" disabled={!run.decisions.some((item) => item.time_ns > cursor)} onClick={() => step(true)}>Next decision</button>
              <label className="inline-label">Speed <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={1}>1×</option><option value={10}>10×</option><option value={30}>30×</option></select></label>
              <button type="button" onClick={() => seek(deadline)}>Skip to deadline</button>
            </div>
          </div>
          <OrderBook book={now.book} time={now.snapshot.time_ns} preDecision={Boolean(now.decision)} />
        </div>
      </section>
    </>
  );
}
