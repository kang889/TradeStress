import { useState } from 'react';
import type { FixtureRequest, Presets, ScenarioConfig } from './api/schema';
import { dollars, dollarsToTicks, money, number, percent, scenarioLabel } from './format';

type Props = {
  presets: Presets;
  busy: boolean;
  error: string;
  initial: ScenarioConfig;
  onRun: (config: ScenarioConfig | FixtureRequest) => void;
};

export function Setup({ presets, busy, error, initial, onRun }: Props) {
  const [config, setConfig] = useState(initial);
  const change = <K extends keyof ScenarioConfig>(key: K, value: ScenarioConfig[K]) =>
    setConfig((current) => ({ ...current, [key]: value }));
  const barrels = (config.hedge_contracts ?? 0) * presets.contract_barrels;
  const available = config.inventory_barrels ?? 0;
  const coverage = available ? barrels / available : 0;

  return (
    <>
      <div className="page-intro">
        <h1 tabIndex={-1}>Configure a hedge</h1>
        <p>Analyze how selling WTI futures against existing physical crude inventory performs under a simulated market shock. A short futures position offsets a declining oil valuation; you are not buying physical oil or placing real trades.</p>
      </div>
      <div className="setup-grid">
        <form className="panel" onSubmit={(event) => { event.preventDefault(); onRun(config); }}>
          <fieldset disabled={busy}>
            <legend>Market scenario</legend>
            <div className="row">
              <label>Scenario
                <select value={config.scenario} onChange={(event) => change('scenario', event.target.value as ScenarioConfig['scenario'])}>
                  {presets.scenarios.map((scenario) => <option value={scenario} key={scenario}>{scenarioLabel[scenario]}</option>)}
                </select>
              </label>
              <label>Replay duration
                <select value={config.duration_minutes} onChange={(event) => change('duration_minutes', Number(event.target.value) as ScenarioConfig['duration_minutes'])}>
                  {presets.durations_minutes.map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
                </select>
              </label>
            </div>
            {config.scenario === 'inventory_shock' && <div className="row">
              <label>Shock direction
                <select value={config.shock_direction} onChange={(event) => change('shock_direction', event.target.value as ScenarioConfig['shock_direction'])}>
                  <option value="down">Price falls</option>
                  <option value="up">Price rises</option>
                </select>
              </label>
              <label>Shock size (USD/barrel)
                <input required type="number" min="0.01" max="20" step="0.01"
                  value={config.shock_size_ticks === undefined ? '' : dollars(config.shock_size_ticks)}
                  onChange={(event) => change('shock_size_ticks', dollarsToTicks(event.target.value))} />
                <small className="field-note">{config.shock_size_ticks ?? 0} ticks at $0.01 per barrel</small>
              </label>
            </div>}
          </fieldset>

          <fieldset disabled={busy}>
            <legend>Physical exposure and hedge target</legend>
            <div className="row">
              <label>Existing crude inventory (barrels)
                <input required type="number" min="1000" max="1000000" value={config.inventory_barrels ?? ''} onChange={(event) => change('inventory_barrels', event.target.valueAsNumber || undefined)} />
              </label>
              <label>Target short (CL contracts)
                <input required type="number" min="1" max={Math.floor(available / presets.contract_barrels)}
                  value={config.hedge_contracts ?? ''} onChange={(event) => change('hedge_contracts', event.target.valueAsNumber || undefined)} />
              </label>
            </div>
            <p className="coverage"><strong>{number(barrels)} barrels</strong> targeted · {percent(coverage)} of physical inventory</p>
          </fieldset>

          <details className="advanced">
            <summary>Advanced inputs</summary>
            <fieldset className="row" disabled={busy}>
              <label>Tape seed <input required type="number" min="0" max="4294967295" value={config.seed ?? ''} onChange={(event) => change('seed', Number.isNaN(event.target.valueAsNumber) ? undefined : event.target.valueAsNumber)} /></label>
              <label>Initial price (ticks) <input required type="number" min="100" max="100000" value={config.initial_price_ticks ?? ''} onChange={(event) => change('initial_price_ticks', event.target.valueAsNumber || undefined)} /></label>
              <label>Constant basis (ticks) <input required type="number" min="-1000" max="1000" value={config.basis_ticks ?? ''} onChange={(event) => change('basis_ticks', Number.isNaN(event.target.valueAsNumber) ? undefined : event.target.valueAsNumber)} /></label>
              <label>Fee per filled contract (cents) <input required type="number" min="0" max="100000" value={config.fee_per_contract_cents ?? ''} onChange={(event) => change('fee_per_contract_cents', Number.isNaN(event.target.valueAsNumber) ? undefined : event.target.valueAsNumber)} /></label>
            </fieldset>
          </details>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions">
            <button className="primary" type="submit" disabled={busy}>{busy ? 'Running comparison…' : 'Run comparison'}</button>
            <button type="button" disabled={busy} onClick={() => onRun({ fixture: presets.fixture })}>Run golden fixture</button>
          </div>
          {busy && <p role="status" className="muted">Executing all three policies on one seeded market tape.</p>}
        </form>
        <aside className="setup-aside">
          <section className="panel instrument">
            <div className="instrument-title"><span className="ticker">CL</span><div><h2>WTI Crude Oil</h2><p>Simulated single futures contract</p></div></div>
            <dl className="details">
              <div><dt>Contract size</dt><dd>{number(presets.contract_barrels)} barrels</dd></div>
              <div><dt>Minimum tick</dt><dd>{money(presets.tick_cents_per_barrel)} per barrel</dd></div>
              <div><dt>Tick value</dt><dd>{money(presets.tick_value_cents)} per contract</dd></div>
            </dl>
            <p>Short futures can offset a fall in the model value of oil you already hold. Any barrels outside the filled hedge remain exposed.</p>
            <a href={presets.cme_spec_url}>CME contract specifications</a>
          </section>
          <section className="panel">
            <h2>EIA inventory release context</h2>
            <p>The standard weekly release is Wednesday at 10:30 a.m. Eastern, with published exceptions. The shock in this replay is hypothetical.</p>
            <a href={presets.eia_schedule_url}>EIA release schedule</a>
          </section>
        </aside>
      </div>
    </>
  );
}
