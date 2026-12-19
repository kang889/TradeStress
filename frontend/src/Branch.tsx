import { useState, type Dispatch, type SetStateAction } from 'react';
import type { Comparison, FixtureRequest, Run, ScenarioConfig } from './api/schema';
import { fork } from './api/client';
import { Charts } from './Charts';
import { runContext } from './Workspace';
import { branchSummary, clock, number, plural, policies, policyLabel, second, signed, tone, type Policy, type Replay } from './format';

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

export function Branch({ comparison, run, replay, config, setReplay, back }: {
  comparison: Comparison; run: Run; replay: Replay; config: ScenarioConfig | FixtureRequest;
  setReplay: Dispatch<SetStateAction<Replay | undefined>>; back: () => void;
}) {
  const { point, alternate, result } = replay;
  const options = policies.filter((item) => item !== run.policy);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cursor, setCursor] = useState(point.time_ns);
  const replaced = run.decisions.find((item) => item.decision_id === point.decision_id);
  const pending = result && result.alternative.policy !== alternate;

  async function runBranch() {
    setBusy(true);
    setError('');
    try {
      const response = await fork({
        scenario_config: config, original_policy: run.policy, original_result_digest: run.result_digest,
        tape_digest: comparison.market_tape.tape_digest, checkpoint_id: point.checkpoint_id,
        prefix_digest: point.prefix_digest, alternate_policy: alternate,
      });
      setReplay((current) => current && { ...current, result: response });
      setCursor(point.time_ns);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The replay failed.');
    } finally {
      setBusy(false);
    }
  }

  const deltas = result ? result.original.attribution.map((row) => ({
    row, alternative: result.alternative.attribution.find((item) => item.id === row.id)!.signed_cents,
    change: result.attribution_deltas_cents[row.id] ?? 0,
  })) : [];
  const material = deltas.filter((item) => item.change !== 0).sort((x, y) => Math.abs(y.change) - Math.abs(x.change));
  const reconciles = result && deltas.reduce((sum, item) => sum + item.change, 0) === result.net_pnl_delta_cents;
  const verified = result && result.ancestry.tape_digest === comparison.market_tape.tape_digest
    && result.ancestry.prefix_digest === point.prefix_digest;
  const altLabel = result && `${policyLabel[result.alternative.policy]}${pending ? ' (last run)' : ''}`;
  const originalAfter = result && after(result.original, point.time_ns);
  const alternativeAfter = result && after(result.alternative, point.time_ns);

  return (
    <>
      <div className="page-intro">
        <div className="section-heading"><h1 tabIndex={-1}>Counterfactual replay</h1>
          <button type="button" onClick={back}>Back to investigation</button></div>
        <p>Would a different strategy from the {clock(point.time_ns)} decision have changed the outcome?</p>
        <p className="context">{policyLabel[run.policy]} original · {runContext(comparison, run)}</p>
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
        <form className="branch-form" onSubmit={(event) => { event.preventDefault(); void runBranch(); }}>
          <label>Alternative strategy<select value={alternate} disabled={busy}
            onChange={(event) => setReplay((current) => current && { ...current, alternate: event.target.value as Policy })}>
            {options.map((item) => <option key={item} value={item}>{policyLabel[item]}</option>)}
          </select></label>
          <button type="submit" className="primary" disabled={busy}>{busy ? 'Replaying…' : 'Run alternative'}</button>
        </form>
        {busy && <p role="status">Re-executing the original to {clock(point.time_ns)}, verifying its digests, then running {policyLabel[alternate]}.</p>}
        {error && <div role="alert" className="error">{error} <button type="button" onClick={() => void runBranch()}>Try again</button></div>}
        {pending && !busy && <p role="status" className="pending">{policyLabel[alternate]} has not been run yet. The results below are for the last run, {policyLabel[result.alternative.policy]}.</p>}
      </section>

      {result && <>
        <section className={pending ? 'panel branch-compare stale' : 'panel branch-compare'} aria-labelledby="branch-heading">
          <div className="section-heading"><h2 id="branch-heading">Original vs alternative at deadline</h2>
            {verified && <span className="state">Same market tape and history to {clock(point.time_ns)} verified</span>}</div>
          <p className="outcome-line">{branchSummary(result)}</p>
          <div className="scroll-table" role="region" aria-label="Deadline comparison table" tabIndex={0}><table className="branch-table">
            <thead><tr><th scope="col">Metric</th><th scope="col">Original · {policyLabel[run.policy]}</th><th scope="col">Alternative · {altLabel}</th><th scope="col">Change</th></tr></thead>
            <tbody>
              <tr><th scope="row">Net marked P&amp;L</th><td>{signed(result.original.net_pnl_cents)}</td><td>{signed(result.alternative.net_pnl_cents)}</td><td className={tone(result.net_pnl_delta_cents)}>{signed(result.net_pnl_delta_cents)}</td></tr>
              <tr><th scope="row">Hedge completed</th><td>{result.original.filled_contracts} / {result.original.intended_contracts} CL</td><td>{result.alternative.filled_contracts} / {result.alternative.intended_contracts} CL</td><td>{delta(result.filled_contracts_delta, ' CL')}</td></tr>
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
          {originalAfter && alternativeAfter && <p className="muted">From {clock(point.time_ns)} onward, the original executed {plural(originalAfter.contracts, 'contract')} in {plural(originalAfter.events, 'fill event')}; the alternative executed {plural(alternativeAfter.contracts, 'contract')} in {plural(alternativeAfter.events, 'fill event')}. History before the fork and every external market instruction are shared; the order book after the fork can differ because each strategy consumes different bids.</p>}
          <div className="scroll-table" role="region" aria-label="P&L contribution comparison table" tabIndex={0}><table className="branch-table">
            <thead><tr><th scope="col">Component</th><th scope="col">Original</th><th scope="col">Alternative</th><th scope="col">Change</th></tr></thead>
            <tbody>{deltas.map(({ row, alternative, change }) =>
              <tr key={row.id} className={change ? 'changed' : ''}><th scope="row">{row.label}</th><td>{signed(row.signed_cents)}</td><td>{signed(alternative)}</td><td className={tone(change)}>{signed(change)}</td></tr>)}
              <tr className="total"><th scope="row">Net change</th><td>{signed(result.original.net_pnl_cents)}</td><td>{signed(result.alternative.net_pnl_cents)}</td><td className={tone(result.net_pnl_delta_cents)}>{signed(result.net_pnl_delta_cents)}</td></tr>
            </tbody>
          </table></div>
          <p className={reconciles ? 'muted' : 'error'}>{reconciles ? `The six changes sum exactly to ${signed(result.net_pnl_delta_cents)}.` : 'The component changes do not sum to the net change.'}</p>
        </section>

        <section className={pending ? 'panel stale' : 'panel'} aria-labelledby="sync-heading">
          <h2 id="sync-heading">Synchronized replay</h2>
          <p className="muted">Solid lines are the original and dashed lines the alternative; they overlap until the fork marker at {clock(point.time_ns)}. The cursor shows the selected time, not the final results above.</p>
          <Charts original={result.original} alternative={result.alternative} cursor={cursor} seek={setCursor} forkTime={point.time_ns} />
          <label className="scrubber">Selected time {clock(cursor)}
            <input type="range" min="0" max={run.deadline_ns / second} value={cursor / second}
              onChange={(event) => setCursor(Number(event.target.value) * second)} aria-valuetext={clock(cursor)} />
          </label>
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
