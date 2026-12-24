import { useState } from 'react';
import type { FixtureRequest, Presets, ScenarioConfig } from './api/schema';
import { dollars, money, number, parseTicks, perBarrel, percent, scenarioDescription, scenarioLabel } from './format';
import { HistoricalContext, historicalPresets, matchesPreset, type HistoricalPresetId } from './HistoricalContext';

type Props = {
  presets: Presets;
  busy: boolean;
  error: string;
  config: ScenarioConfig;
  presetId?: HistoricalPresetId;
  setPresetId: (id?: HistoricalPresetId) => void;
  onChange: (config: ScenarioConfig) => void;
  onRun: (config: ScenarioConfig | FixtureRequest, id?: HistoricalPresetId) => void;
};

const historicalIds = Object.keys(historicalPresets) as HistoricalPresetId[];

export function Setup({ presets, busy, error, config, presetId, setPresetId, onChange, onRun }: Props) {
  const [shockText, setShockText] = useState(dollars(config.shock_size_ticks ?? 200));
  const shock = parseTicks(shockText, 1, 2000);
  const shockInvalid = config.scenario === 'inventory_shock' && Boolean(shock.error);
  const change = <K extends keyof ScenarioConfig>(key: K, value: ScenarioConfig[K]) => {
    const next = { ...config, [key]: value };
    onChange(next);
    if (presetId && !matchesPreset(next, presetId)) setPresetId(undefined);
  };
  const barrels = (config.hedge_contracts ?? 0) * presets.contract_barrels;
  const available = config.inventory_barrels ?? 0;
  const coverage = available ? barrels / available : 0;
  const scenario = config.scenario ?? 'inventory_shock';

  return (
    <>
      <div className="page-intro">
        <h1 tabIndex={-1}>Configure a hedge</h1>
        <p>Analyze how selling WTI crude futures against oil inventory you already hold performs under a simulated market shock. A short futures position gains when the price falls, offsetting the lower inventory value. No physical oil is bought and no real trades are placed.</p>
      </div>
      <form className="setup-grid" onSubmit={(event) => {
        event.preventDefault();
        if (!shockInvalid) onRun({ ...config, shock_size_ticks: shock.ticks ?? config.shock_size_ticks }, presetId);
      }}>
        <div className="panel setup-options">
          <fieldset disabled={busy}>
            <legend>Physical exposure and hedge target</legend>
            <div className="row">
              <label>Existing crude inventory (barrels)
                <input required type="number" min="1000" max="1000000" value={config.inventory_barrels ?? ''} onChange={(event) => change('inventory_barrels', event.target.valueAsNumber || undefined)} />
              </label>
              <label>Target short futures (CL contracts)
                <input required type="number" min="1" max={Math.floor(available / presets.contract_barrels)}
                  value={config.hedge_contracts ?? ''} onChange={(event) => change('hedge_contracts', event.target.valueAsNumber || undefined)} />
              </label>
            </div>
            <p className="coverage"><strong>{number(barrels)} barrels</strong> targeted · {percent(coverage)} of inventory. 1 CL contract = {number(presets.contract_barrels)} barrels. This is a planned quantity; the executed hedge depends on fills.</p>
          </fieldset>
          <fieldset disabled={busy}>
            <legend>Scenario presets</legend>
            <div className="preset-options">
              <label><input type="radio" name="scenario-preset" value="custom" checked={!presetId} onChange={() => setPresetId(undefined)} />
                <span>Custom simulation</span>
              </label>
              {historicalIds.map((id) => {
                const preset = historicalPresets[id];
                return <label key={id}>
                  <input type="radio" name="scenario-preset" value={id} checked={presetId === id} onChange={() => {
                    onChange({ ...config, ...preset.config });
                    setShockText(dollars(preset.config.shock_size_ticks));
                    setPresetId(id);
                  }} />
                  <span>{preset.label}<small>{preset.eventDate} · {perBarrel(preset.changeTicks)}</small></span>
                </label>;
              })}
            </div>
          </fieldset>
        </div>

        {presetId && <HistoricalContext id={presetId} expanded />}
        <div className="panel setup-fields">
          <fieldset disabled={busy}>
            <legend>Market scenario</legend>
            <div className="row">
              <div className="field"><label>Scenario
                <select value={scenario} aria-describedby="scenario-note" onChange={(event) => change('scenario', event.target.value as ScenarioConfig['scenario'])}>
                  {presets.scenarios.map((item) => <option value={item} key={item}>{scenarioLabel[item]}</option>)}
                </select></label>
                <small className="field-note" id="scenario-note">{scenarioDescription[scenario]}</small>
              </div>
              <div className="field"><label>Simulation duration
                <select value={config.duration_minutes} aria-describedby="duration-note" onChange={(event) => change('duration_minutes', Number(event.target.value) as ScenarioConfig['duration_minutes'])}>
                  {presets.durations_minutes.map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
                </select></label>
                <small className="field-note" id="duration-note">Elapsed simulated time from start to deadline. The model determines when hedge decisions begin.</small>
              </div>
            </div>
            {scenario === 'inventory_shock' && <div className="row">
              <label>Shock direction
                <select value={config.shock_direction} onChange={(event) => change('shock_direction', event.target.value as ScenarioConfig['shock_direction'])}>
                  <option value="down">Price falls</option>
                  <option value="up">Price rises</option>
                </select>
              </label>
              <div className="field"><label>Shock size (USD per barrel)
                <input required inputMode="decimal" type="text" value={shockText} aria-invalid={shockInvalid}
                  aria-describedby="shock-note" onChange={(event) => {
                    setShockText(event.target.value);
                    const parsed = parseTicks(event.target.value, 1, 2000);
                    if (parsed.ticks !== undefined) change('shock_size_ticks', parsed.ticks);
                    else setPresetId(undefined);
                  }} /></label>
                <small className={shockInvalid ? 'field-note field-error' : 'field-note'} id="shock-note">
                  {shock.error ?? `${number(shock.ticks!)} ticks of ${money(presets.tick_cents_per_barrel)} per barrel`}</small>
              </div>
            </div>}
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
            <button className="primary" type="submit" disabled={busy || shockInvalid}>{busy ? 'Running comparison…' : 'Run comparison'}</button>
            <button type="button" disabled={busy} aria-describedby="example-note" onClick={() => onRun({ fixture: presets.fixture })}>Run example</button>
          </div>
          <p className="muted" id="example-note">Run example uses the fixed Golden A test: 10,000 barrels, a 10 CL target and a 5-minute simulation. Run comparison generates a synthetic market from your inputs.</p>
          {busy && <p role="status" className="muted">Running all three strategies on one seeded market tape.</p>}
        </div>
        <section className="panel instrument">
          <div className="instrument-title"><span className="ticker">CL</span><div><h2>WTI Crude Oil futures</h2><p>One simulated contract</p></div></div>
          <dl className="details">
            <div><dt>Contract size</dt><dd>{number(presets.contract_barrels)} barrels</dd></div>
            <div><dt>Minimum tick</dt><dd>{money(presets.tick_cents_per_barrel)} per barrel</dd></div>
            <div><dt>Tick value</dt><dd>{money(presets.tick_value_cents)} per contract</dd></div>
          </dl>
          <a href={presets.cme_spec_url}>CME contract specifications</a>
        </section>
        {!presetId && <section className="panel setup-context">
          <h2>EIA inventory release context</h2>
          <p>The standard weekly petroleum release is Wednesday at 10:30 a.m. Eastern, with published exceptions. The shock here is hypothetical and is not historical order data.</p>
          <p><a href={presets.eia_schedule_url}>EIA release schedule</a></p>
        </section>}
      </form>
    </>
  );
}
