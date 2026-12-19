import { useState } from 'react';
import type { BranchResult, Checkpoint, Comparison, FixtureRequest, Run, ScenarioConfig } from './api/schema';
import { fork } from './api/client';
import { Charts } from './Charts';
import { clock, money, number, policies, policyLabel, scenarioLabel, second, signed, tone } from './format';

export function Branch({ comparison, run, point, config, back }: {
  comparison: Comparison; run: Run; point: Checkpoint; config: ScenarioConfig | FixtureRequest; back: () => void;
}) {
  const options = policies.filter((item) => item !== run.policy);
  const [alternate, setAlternate] = useState<Run['policy']>(options[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<BranchResult>();
  const [cursor, setCursor] = useState(point.time_ns);
  const replaced = run.decisions.find((item) => item.decision_id === point.decision_id);

  async function runBranch() {
    setBusy(true);
    setError('');
    try {
      const replay = await fork({
        scenario_config: config, original_policy: run.policy, original_result_digest: run.result_digest,
        tape_digest: comparison.market_tape.tape_digest, checkpoint_id: point.checkpoint_id,
        prefix_digest: point.prefix_digest, alternate_policy: alternate,
      });
      setResult(replay);
      setCursor(point.time_ns);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The replay failed.');
    } finally {
      setBusy(false);
    }
  }

  const completed = result?.ancestry.prior_filled_contracts ?? point.prior_filled_contracts;
  const net = result?.net_pnl_delta_cents ?? 0;
  const exposure = result?.remaining_exposure_delta_barrels ?? 0;
  const observed = result?.alternative.decisions.find((item) => item.time_ns === point.time_ns && item.decision_id.startsWith('alt-'));
  const after = (item: Run) => item.fills.filter((fill) => fill.time_ns >= point.time_ns);
  return (
    <>
      <div className="page-intro">
        <div className="section-heading"><h1 tabIndex={-1}>Counterfactual replay</h1><button type="button" onClick={back}>Return to original</button></div>
        <p>Test a different execution policy from a recorded pre-decision checkpoint.</p>
      </div>
      <section className="panel fork-control">
        <h2>Replace {point.decision_id} at {clock(point.time_ns)}</h2>
        {replaced && <p>{policyLabel[run.policy]} originally {replaced.planned_qty > 0 ?
          `requested ${replaced.planned_qty} contracts` : 'skipped the order'} with {replaced.observed_bid_depth} visible bid contracts inside its execution bound.</p>}
        <dl className="fork-facts">
          <div><dt>Already filled</dt><dd>{completed} contracts</dd></div>
          <div><dt>Remaining target</dt><dd>{point.remaining_contracts} contracts</dd></div>
          <div><dt>Original deadline</dt><dd>{clock(run.deadline_ns)}</dd></div>
          <div><dt>Fixed market</dt><dd>{comparison.fixture ? 'Golden fixture A' : scenarioLabel[comparison.scenario_config.scenario ?? 'inventory_shock']} · seed {comparison.market_tape.seed}</dd></div>
        </dl>
        <p className="muted">The fork preserves earlier decisions, executions, book priority, and every external market instruction.</p>
        <form className="branch-form" onSubmit={(event) => { event.preventDefault(); void runBranch(); }}>
          <label>Alternative policy<select value={alternate} disabled={busy} onChange={(event) => setAlternate(event.target.value as Run['policy'])}>
            {options.map((item) => <option key={item} value={item}>{policyLabel[item]}</option>)}
          </select></label>
          <button type="submit" className="primary" disabled={busy}>{busy ? 'Replaying…' : result ? 'Replace branch' : 'Run alternative'}</button>
        </form>
        {busy && <p role="status">Verifying the original tape and checkpoint.</p>}
        {error && <p role="alert" className="error">{error}</p>}
      </section>
      {result && <>
        <section className="panel branch-compare" aria-labelledby="branch-heading">
          <div className="section-heading"><h2 id="branch-heading">Branch comparison</h2><span className="state">Shared prefix verified</span></div>
          <p>In this hypothetical scenario, the alternative marked P&amp;L was <strong>{net === 0 ? 'unchanged' : net > 0 ? `${money(net)} higher` : `${money(-net)} lower`}</strong>
            {' '}and residual exposure was <strong>{exposure === 0 ? 'unchanged' : `${number(Math.abs(exposure))} barrels ${exposure > 0 ? 'higher' : 'lower'}`}</strong>.</p>
          {observed && <p className="muted">At the fork, {policyLabel[observed.policy]} {observed.planned_qty ?
            `requested ${observed.planned_qty} contracts` : 'recorded a skip'}. The original recorded {after(result.original).length} fills from the fork onward, and the alternative recorded {after(result.alternative).length}.</p>}
          <Charts original={result.original} alternative={result.alternative} cursor={cursor} seek={setCursor} forkTime={point.time_ns} />
          <label className="scrubber">Compare at {clock(cursor)}
            <input type="range" min="0" max={run.deadline_ns / second} value={cursor / second}
              onChange={(event) => setCursor(Number(event.target.value) * second)} aria-valuetext={clock(cursor)} />
          </label>
          <details><summary>Replay identity</summary><dl className="hashes">
            <dt>External tape SHA-256</dt><dd>{result.ancestry.tape_digest}</dd>
            <dt>Prefix SHA-256</dt><dd>{result.ancestry.prefix_digest}</dd>
          </dl></details>
        </section>
        <section className="panel comparison">
          <h2>Terminal outcomes</h2>
          <div className="scroll-table"><table>
            <thead><tr><th scope="col">Metric</th><th scope="col">Original · {policyLabel[run.policy]}</th><th scope="col">Alternative · {policyLabel[result.alternative.policy]}</th><th scope="col">Change</th></tr></thead>
            <tbody>
              <tr><th scope="row">Net marked P&amp;L</th><td>{signed(result.original.net_pnl_cents)}</td><td>{signed(result.alternative.net_pnl_cents)}</td><td className={tone(net)}>{signed(net)}</td></tr>
              <tr><th scope="row">Filled contracts</th><td>{result.original.filled_contracts}</td><td>{result.alternative.filled_contracts}</td><td>{result.filled_contracts_delta}</td></tr>
              <tr><th scope="row">Residual barrels</th><td>{number(result.original.remaining_exposure_barrels)}</td><td>{number(result.alternative.remaining_exposure_barrels)}</td><td>{number(exposure)}</td></tr>
              {result.original.attribution.map((row) => {
                const changed = result.alternative.attribution.find((item) => item.id === row.id);
                const delta = result.attribution_deltas_cents[row.id];
                return <tr key={row.id}><th scope="row">{row.label}</th><td>{signed(row.signed_cents)}</td>
                  <td>{changed && signed(changed.signed_cents)}</td><td className={tone(delta)}>{signed(delta)}</td></tr>;
              })}
            </tbody>
          </table></div>
        </section>
      </>}
    </>
  );
}
