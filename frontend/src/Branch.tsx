import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import type { Comparison, FixtureRequest, Run, ScenarioConfig } from './api/schema';
import { fork } from './api/client';
import { Charts } from './Charts';
import { Terms, terms } from './Terms';
import { runContext, SimulationClock } from './Workspace';
import { branchSummary, clock, matchesCheckpoint, money, number, percent, plural, policies, policyLabel, second, signed, stateAt, tone, waterfall, type Policy, type Replay } from './format';

// Input: run, line style | Action: completion bar with exact filled/target CL and percent | Output: element
function Completion({ run, style }: { run: Run; style: 'original' | 'alternative' }) {
  return <span className="completion"><span className={`bar ${style}`} aria-hidden="true"><i style={{ width: `${100 * run.fill_rate}%` }} /></span>
    {run.filled_contracts} / {run.intended_contracts} CL · {percent(run.fill_rate)}</span>;
}

// Input: signed deltas in accounting order, server net delta | Action: cumulative signed waterfall from $0 on one scale; zero rows summarised | Output: figure
function Waterfall({ rows, total }: { rows: { id: string; label: string; change: number; note: string }[]; total: number }) {
  const { steps, zero, min, max } = waterfall(rows, total);
  if (!steps.length && total === 0) return <p className="empty-state">All six component changes are $0.00, so there is nothing to plot.</p>;
  const span = max - min || 1;
  const x = (value: number) => `${100 * (value - min) / span}%`;
  const bar = (from: number, to: number) => ({ left: x(Math.min(from, to)), width: `${100 * Math.abs(to - from) / span}%` });
  const notes = Object.fromEntries(rows.map((row) => [row.id, row.note]));
  return <figure className="waterfall">
    <figcaption className="muted">Signed contribution waterfall. Each bar starts where the previous one ended, from $0.00 to the net change; bars left of the zero line reduce the alternative's P&amp;L relative to the original.</figcaption>
    <ol aria-label="Signed contribution waterfall">
      {steps.map((step) => <li key={step.id}>
        <span className="wf-label">{step.label}</span>
        <span className="wf-track" aria-hidden="true"><b className="wf-zero" style={{ left: x(0) }} /><i className={tone(step.change)} style={bar(step.start, step.end)} /></span>
        <span className="wf-value"><strong className={tone(step.change)}>{signed(step.change)}</strong>{notes[step.id]} <small>running total {signed(step.end)}</small></span>
      </li>)}
      <li className="wf-total">
        <span className="wf-label">Net change</span>
        <span className="wf-track" aria-hidden="true"><b className="wf-zero" style={{ left: x(0) }} /><i className={tone(total)} style={bar(0, total)} /></span>
        <span className="wf-value"><strong className={tone(total)}>{signed(total)}</strong> <small>from $0.00</small></span>
      </li>
    </ol>
    {zero.length > 0 && <p className="muted">No change ($0.00): {zero.map((row) => row.label.toLowerCase()).join(', ')}.</p>}
    <div className="wf-axis muted" aria-hidden="true"><span /><span className="wf-scale"><span>{signed(min)}</span><span>{signed(max)}</span></span><span /></div>
  </figure>;
}

// Input: run, fork time | Action: count fill events and contracts at or after the fork | Output: totals
const after = (run: Run, time: number) => {
  const fills = run.fills.filter((fill) => fill.time_ns >= time);
  return { events: fills.length, contracts: fills.reduce((sum, fill) => sum + fill.fill_qty, 0) };
};
const delta = (value: number, unit = '') => `${value > 0 ? '+' : ''}${number(value)}${unit}`;
// Input: original and alternative signed cents | Action: name a same-sign change as a larger/smaller loss or gain | Output: suffix
const trend = (original: number, alternative: number) =>
  original < 0 && alternative < 0 ? (alternative > original ? ' (smaller loss)' : ' (larger loss)')
    : original > 0 && alternative > 0 ? (alternative > original ? ' (larger gain)' : ' (smaller gain)') : '';

export function Branch({ comparison, run, replay, config, setReplay, back, sourceContext }: {
  comparison: Comparison; run: Run; replay: Replay; config: ScenarioConfig | FixtureRequest;
  setReplay: Dispatch<SetStateAction<Replay | undefined>>; back: () => void; sourceContext?: ReactNode;
}) {
  const { point, alternate, detail, results, showAll } = replay;
  const options = policies.filter((item) => item !== run.policy);
  const [running, setRunning] = useState<Policy>();
  const [errors, setErrors] = useState<Partial<Record<Policy, string>>>({});
  const [cursor, setCursor] = useState(point.time_ns);
  const operation = useRef<AbortController | null>(null);
  useEffect(() => () => operation.current?.abort(), []);
  const replaced = run.decisions.find((item) => item.decision_id === point.decision_id);
  const result = detail && results[detail];
  const pending = result && detail !== alternate;
  const unavailable = point.remaining_contracts <= 0;
  const verified = options.filter((policy) => results[policy]);

  function selectAlternative(policy: Policy) {
    setReplay((current) => current?.key === replay.key
      ? { ...current, alternate: policy, detail: results[policy] ? policy : current.detail } : current);
    if (results[policy] && policy !== detail) setCursor(point.time_ns);
  }

  async function runBranches(targets: Policy[], all = false) {
    if (operation.current || unavailable) return;
    if (all) setReplay((current) => current?.key === replay.key
      ? { ...current, showAll: true, alternate: current.detail ?? current.alternate } : current);
    const missing = targets.filter((policy) => !results[policy]);
    if (!missing.length) {
      if (!all) selectAlternative(targets[0]);
      return;
    }

    const controller = new AbortController();
    operation.current = controller;
    const tape = comparison.market_tape.tape_digest;
    try {
      for (const policy of missing) {
        if (controller.signal.aborted) break;
        setRunning(policy);
        setErrors((current) => ({ ...current, [policy]: undefined }));
        try {
          const response = await fork({
            scenario_config: config, original_policy: run.policy, original_result_digest: run.result_digest,
            tape_digest: tape, checkpoint_id: point.checkpoint_id, prefix_digest: point.prefix_digest, alternate_policy: policy,
          }, controller.signal);
          if (controller.signal.aborted) break;
          if (!matchesCheckpoint(response, run, point, tape, policy)) {
            throw new Error('The replay response does not match this checkpoint.');
          }
          setReplay((current) => {
            if (current?.key !== replay.key) return current;
            const nextDetail = all ? current.detail ?? policy : policy;
            return { ...current, results: { ...current.results, [policy]: response }, detail: nextDetail, alternate: nextDetail };
          });
          if (!all) setCursor(point.time_ns);
        } catch (failure) {
          if (!controller.signal.aborted) setErrors((current) => ({
            ...current, [policy]: failure instanceof Error ? failure.message : 'The replay failed.',
          }));
        }
      }
    } finally {
      operation.current = null;
      if (!controller.signal.aborted) setRunning(undefined);
    }
  }

  const deltas = result ? result.original.attribution.map((row) => ({
    row, alternative: result.alternative.attribution.find((item) => item.id === row.id)!.signed_cents,
    change: result.attribution_deltas_cents[row.id] ?? 0,
  })) : [];
  const material = deltas.filter((item) => item.change !== 0).sort((x, y) => Math.abs(y.change) - Math.abs(x.change));
  const reconciles = result && deltas.reduce((sum, item) => sum + item.change, 0) === result.net_pnl_delta_cents;
  const altLabel = result && `${policyLabel[result.alternative.policy]}${pending ? ' (last run)' : ''}`;
  const originalAfter = result && after(result.original, point.time_ns);
  const alternativeAfter = result && after(result.alternative, point.time_ns);
  const originalAtTime = result && stateAt(result.original, cursor);
  const alternativeAtTime = result && stateAt(result.alternative, cursor);

  return (
    <>
      <div className="page-intro">
        <div className="section-heading"><h1 tabIndex={-1}>Counterfactual replay</h1>
          <button type="button" onClick={back}>Back to investigation</button></div>
        <p>{runContext(comparison)} · {policyLabel[run.policy]} original · Fork at {clock(point.time_ns)} elapsed</p>
        {sourceContext}
        <SimulationClock run={run} />
      </div>
      <section className="panel fork-control" aria-labelledby="fork-heading">
        <h2 id="fork-heading">Replace the {clock(point.time_ns)} {policyLabel[run.policy]} decision</h2>
        {replaced && <p>{policyLabel[run.policy]} {replaced.planned_qty > 0 ? `requested ${plural(replaced.planned_qty, 'contract')}` : 'skipped the order'} with {replaced.observed_bid_depth} CL bid visible inside its price bound.</p>}
        <dl className="fork-facts">
          <div><dt>Already filled (kept)</dt><dd>{plural(point.prior_filled_contracts, 'contract')}</dd></div>
          <div><dt>Remaining target</dt><dd>{plural(point.remaining_contracts, 'contract')}</dd></div>
          <div><dt>Deadline (unchanged)</dt><dd>{clock(run.deadline_ns)}</dd></div>
          <div><dt>Market tape (unchanged)</dt><dd>seed {comparison.market_tape.seed}</dd></div>
        </dl>
        <form className="branch-form" onSubmit={(event) => { event.preventDefault(); void runBranches([alternate]); }}>
          <label>Alternative strategy<select value={alternate} disabled={Boolean(running) || unavailable}
            onChange={(event) => selectAlternative(event.target.value as Policy)}>
            {options.map((item) => <option key={item} value={item}>{policyLabel[item]}</option>)}
          </select></label>
          <button type="submit" className="primary" disabled={Boolean(running) || unavailable}>Run alternative</button>
          <button type="button" disabled={Boolean(running) || unavailable || (showAll && verified.length === options.length)}
            onClick={() => void runBranches(options, true)}>Compare all alternatives</button>
        </form>
        {unavailable && <p className="empty-state">This checkpoint has no remaining hedge target.</p>}
        {running && <p role="status">Verifying history to {clock(point.time_ns)} and replaying {policyLabel[running]}…</p>}
        {options.map((policy) => errors[policy] && <div key={policy} className="error">
          <span role="alert">{policyLabel[policy]} failed. {errors[policy]}</span>{' '}
          <button type="button" disabled={Boolean(running)} onClick={() => void runBranches([policy])}>Try again · {policyLabel[policy]}</button>
        </div>)}
        {pending && !running && <p role="status" className="pending">{policyLabel[alternate]} {errors[alternate] ? 'has no verified result' : 'has not been run yet'}. The results below are for the last run, {policyLabel[result.alternative.policy]}.</p>}
      </section>

      {showAll && <section className="panel branch-compare" aria-labelledby="all-policies-heading">
        <h2 id="all-policies-heading">All policies at deadline</h2>
        <p role="status" className="muted">{verified.length === options.length
          ? `Both alternatives share verified market tape and history to ${clock(point.time_ns)}.`
          : `${verified.length} of ${options.length} alternatives verified at the ${clock(point.time_ns)} checkpoint.`}</p>
        <div className="scroll-table" role="region" aria-label="All-policy comparison table" tabIndex={0}>
          <table className="branch-table all-policies-table" aria-labelledby="all-policies-heading">
            <thead><tr><th scope="col">Policy</th><th scope="col">Net marked P&amp;L (USD)</th>
              <th scope="col">Completed / target CL</th><th scope="col">Residual exposure (bbl)</th></tr></thead>
            <tbody>{[run, ...verified.map((policy) => results[policy]!.alternative)].map((row) => {
              const original = row.policy === run.policy;
              const active = row.policy === detail;
              const action = active ? 'Inspecting' : 'Inspect';
              return <tr key={row.policy}>
                <th scope="row">{policyLabel[row.policy]} <small>{original ? 'Original' : 'Alternative'}</small>
                  {!original && <button className="text-button" type="button" aria-label={`${action} ${policyLabel[row.policy]}`}
                    aria-pressed={active} disabled={Boolean(running)}
                    onClick={() => selectAlternative(row.policy)}>{action}</button>}
                </th>
                <td>{signed(row.net_pnl_cents)}</td>
                <td><Completion run={row} style={original ? 'original' : 'alternative'} /></td>
                <td>{number(row.remaining_exposure_barrels)} bbl</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </section>}

      {result && <>
        <section className={pending ? 'panel branch-compare stale' : 'panel branch-compare'} aria-labelledby="branch-heading">
          <div className="section-heading"><h2 id="branch-heading">Original vs alternative at deadline</h2>
            <span className="state">Same market tape and history to {clock(point.time_ns)} verified</span></div>
          <div className="delta-tiles">
            <div className="delta-tile"><span>Net P&amp;L change</span><strong className={tone(result.net_pnl_delta_cents)}>{signed(result.net_pnl_delta_cents)}</strong>
              <small>{result.net_pnl_delta_cents > 0 ? 'Higher' : result.net_pnl_delta_cents < 0 ? 'Lower' : 'Unchanged'} for the alternative</small></div>
            <div className="delta-tile"><span>Residual exposure change</span><strong>{delta(result.remaining_exposure_delta_barrels, ' bbl')}</strong>
              <small>{result.remaining_exposure_delta_barrels > 0 ? 'More barrels exposed' : result.remaining_exposure_delta_barrels < 0 ? 'Fewer barrels exposed' : 'Unchanged'}</small></div>
          </div>
          <p className="outcome-line">{branchSummary(result)}</p>
          <div className="scroll-table" role="region" aria-label="Deadline comparison table" tabIndex={0}><table className="branch-table">
            <thead><tr><th scope="col">Metric</th><th scope="col"><b className="swatch original" aria-hidden="true" />Original · {policyLabel[run.policy]}</th><th scope="col"><b className="swatch alternative" aria-hidden="true" />Alternative · {altLabel}</th><th scope="col">Change</th></tr></thead>
            <tbody>
              <tr><th scope="row">Net marked P&amp;L</th><td>{signed(result.original.net_pnl_cents)}</td><td>{signed(result.alternative.net_pnl_cents)}</td><td className={tone(result.net_pnl_delta_cents)}>{signed(result.net_pnl_delta_cents)}</td></tr>
              <tr><th scope="row">Hedge completed</th><td><Completion run={result.original} style="original" /></td><td><Completion run={result.alternative} style="alternative" /></td><td>{delta(result.filled_contracts_delta, ' CL')}</td></tr>
              <tr><th scope="row">Residual exposure</th><td>{number(result.original.remaining_exposure_barrels)} bbl</td><td>{number(result.alternative.remaining_exposure_barrels)} bbl</td><td>{delta(result.remaining_exposure_delta_barrels, ' bbl')}</td></tr>
              <tr><th scope="row">Fill events</th><td>{result.original.fills.length}</td><td>{result.alternative.fills.length}</td><td>{delta(result.alternative.fills.length - result.original.fills.length)}</td></tr>
            </tbody>
          </table></div>
        </section>

        <section className={pending ? 'panel stale' : 'panel'} aria-labelledby="why-heading">
          <h2 id="why-heading">Why the result changed</h2>
          <p>{material.length
            ? <>{material.map((item, index) => <span key={item.row.id}>{index ? (index === material.length - 1 ? ' and ' : ', ') : ''}{index ? item.row.label.toLowerCase() : item.row.label}{' '}
              <strong className={tone(item.change)}>{signed(item.change)}</strong>{trend(item.row.signed_cents, item.alternative)}</span>)}
              {' '}{material.length === 1 ? 'accounts for' : 'sum to'} the {signed(result.net_pnl_delta_cents)} net change{material.length < deltas.length ? `; the other ${deltas.length - material.length} components are unchanged` : ''}.</>
            : 'No component changed, so net P&L is identical.'}</p>
          <Waterfall rows={deltas.map(({ row, alternative, change }) => ({ id: row.id, label: row.label, change, note: trend(row.signed_cents, alternative) }))} total={result.net_pnl_delta_cents} />
          <p className={reconciles ? 'muted' : 'error'} role={reconciles ? undefined : 'alert'}>{reconciles ? `The six changes sum exactly to ${signed(result.net_pnl_delta_cents)}.` : `Reconciliation failure: the component changes sum to ${signed(deltas.reduce((sum, item) => sum + item.change, 0))}, not the server's ${signed(result.net_pnl_delta_cents)} net change.`}</p>
          {originalAfter && alternativeAfter && <p className="muted">From {clock(point.time_ns)} onward, the original executed {plural(originalAfter.contracts, 'contract')} in {plural(originalAfter.events, 'fill event')}; the alternative executed {plural(alternativeAfter.contracts, 'contract')} in {plural(alternativeAfter.events, 'fill event')}. History before the fork and every external market instruction are shared; the order book after the fork can differ because each strategy consumes different bids.</p>}
          <Terms ids={[...new Set(material.flatMap((item) => terms[item.row.id]))]} />
          <details><summary>All six components: original, alternative and change</summary>
          <div className="scroll-table" role="region" aria-label="P&L contribution comparison table" tabIndex={0}><table className="branch-table">
            <thead><tr><th scope="col">Component</th><th scope="col">Original</th><th scope="col">Alternative</th><th scope="col">Change</th></tr></thead>
            <tbody>{deltas.map(({ row, alternative, change }) =>
              <tr key={row.id} className={change ? 'changed' : ''}><th scope="row">{row.label}</th><td>{signed(row.signed_cents)}</td><td>{signed(alternative)}</td><td className={tone(change)}>{signed(change)}</td></tr>)}
              <tr className="total"><th scope="row">Net change</th><td>{signed(result.original.net_pnl_cents)}</td><td>{signed(result.alternative.net_pnl_cents)}</td><td className={tone(result.net_pnl_delta_cents)}>{signed(result.net_pnl_delta_cents)}</td></tr>
            </tbody>
          </table></div></details>
        </section>

        <section className={pending ? 'panel stale' : 'panel'} aria-labelledby="sync-heading">
          <h2 id="sync-heading">Synchronized replay</h2>
          <Charts original={result.original} alternative={result.alternative} cursor={cursor} seek={setCursor} forkTime={point.time_ns} />
          <label className="scrubber">Selected time {clock(cursor)}
            <input type="range" min="0" max={run.deadline_ns / second} value={cursor / second}
              onChange={(event) => setCursor(Number(event.target.value) * second)} aria-valuetext={clock(cursor)} />
          </label>
          {originalAtTime && alternativeAtTime && <dl className="replay-values" aria-label={`Replay values at ${clock(cursor)}`}>
            <div><dt>WTI reference</dt><dd>{money(originalAtTime.snapshot.mark_ticks)}/bbl</dd></div>
            <div><dt>Original · {policyLabel[run.policy]}</dt><dd>{originalAtTime.pnl === undefined ? 'P&L N/A' : signed(originalAtTime.pnl)} · {originalAtTime.snapshot.filled_contracts} CL filled</dd></div>
            <div><dt>Alternative · {altLabel}</dt><dd>{alternativeAtTime.pnl === undefined ? 'P&L N/A' : signed(alternativeAtTime.pnl)} · {alternativeAtTime.snapshot.filled_contracts} CL filled</dd></div>
          </dl>}
          <details><summary>Replay identity</summary><dl className="hashes">
            <dt>External tape SHA-256</dt><dd>{result.ancestry.tape_digest}</dd>
            <dt>Prefix SHA-256</dt><dd>{result.ancestry.prefix_digest}</dd>
            <dt>Original result SHA-256</dt><dd>{result.ancestry.original_result_digest}</dd>
            <dt>Checkpoint</dt><dd>{result.ancestry.checkpoint_id} at {clock(result.ancestry.time_ns)} · {result.ancestry.prior_filled_contracts} CL filled before</dd>
          </dl></details>
        </section>
      </>}
    </>
  );
}
