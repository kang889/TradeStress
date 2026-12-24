import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Checkpoint, Comparison, FixtureRequest, Presets, ScenarioConfig } from './api/schema';
import { compare, getPresets } from './api/client';
import { Branch } from './Branch';
import { Diagnosis } from './Diagnosis';
import { HistoricalContext, matchesPreset, type HistoricalPresetId } from './HistoricalContext';
import { materialContribution, policies, type Focus, type Policy, type Replay, type Stage } from './format';
import { Setup } from './Setup';
import { Workspace } from './Workspace';
import './style.css';

const stages: [Stage, string][] = [['configure', 'Configure'], ['compare', 'Compare'], ['investigate', 'Investigate'], ['replay', 'Replay']];

// Input: comparison | Action: default per-policy focus at the decision time with the most material contribution | Output: focus map
function initialFocus(comparison: Comparison) {
  return Object.fromEntries(comparison.runs.map((run) => [run.policy, {
    cursor: run.decision_time_ns, cursorDecision: run.decisions[0]?.decision_id, category: materialContribution(run),
  }])) as Record<Policy, Focus>;
}

function App() {
  const [presets, setPresets] = useState<Presets>();
  const [comparison, setComparison] = useState<Comparison>();
  const [request, setRequest] = useState<ScenarioConfig | FixtureRequest>();
  const [draft, setDraft] = useState<ScenarioConfig>();
  const [draftPreset, setDraftPreset] = useState<HistoricalPresetId>();
  const [runPreset, setRunPreset] = useState<HistoricalPresetId>();
  const [stage, setStage] = useState<Stage>('configure');
  const [selected, setSelected] = useState<Policy>('immediate');
  const [focus, setFocus] = useState<Record<Policy, Focus>>();
  const [replay, setReplay] = useState<Replay>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const simulation = useRef<AbortController | null>(null);

  function load() {
    setError('');
    void getPresets().then(setPresets).catch(() => setError('The simulator could not load. Check that the local API is running.'));
  }
  useEffect(load, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
  }, [stage, presets]);

  async function run(config: ScenarioConfig | FixtureRequest, presetId?: HistoricalPresetId) {
    if (simulation.current) return;
    const submittedPreset = presetId && !('fixture' in config) && matchesPreset(config, presetId) ? presetId : undefined;
    const controller = new AbortController();
    simulation.current = controller;
    setBusy(true);
    setError('');
    try {
      const result = await compare(config, controller.signal);
      if (simulation.current !== controller) return;
      setComparison(result);
      setRequest(config);
      setRunPreset(submittedPreset && !result.fixture && matchesPreset(result.scenario_config, submittedPreset)
        ? submittedPreset : undefined);
      setSelected('immediate');
      setFocus(initialFocus(result));
      setReplay(undefined);
      setStage('compare');
    } catch (failure) {
      if (simulation.current === controller) {
        setError(failure instanceof Error ? failure.message : 'The comparison failed.');
      }
    } finally {
      if (simulation.current === controller) {
        simulation.current = null;
        setBusy(false);
      }
    }
  }

  function navigate(item: Stage) {
    if (item !== 'configure' && simulation.current) {
      simulation.current.abort();
      simulation.current = null;
      setBusy(false);
    }
    setError('');
    setStage(item);
  }

  const available = (item: Stage) => item === 'configure' || (item === 'replay' ? Boolean(replay) : Boolean(comparison));
  const run_ = comparison?.runs.find((item) => item.policy === selected);
  const updateFocus = (policy: Policy) => (change: Partial<Focus>) => {
    setFocus((current) => current && { ...current, [policy]: { ...current[policy], ...change } });
    if (change.checkpointId) setReplay((current) => current?.policy === policy
      && current.point.checkpoint_id !== change.checkpointId ? undefined : current);
  };
  function rewind(point: Checkpoint) {
    if (!run_ || !comparison) return;
    const key = JSON.stringify([run_.result_digest, comparison.market_tape.tape_digest, point.checkpoint_id, point.time_ns, point.prefix_digest]);
    setReplay((current) => current?.key === key
      ? current : { key, policy: selected, point, alternate: policies.find((item) => item !== selected)!, results: {} });
    setStage('replay');
  }

  let view;
  const sourceContext = runPreset ? <HistoricalContext key={runPreset} id={runPreset} /> : undefined;
  if (stage !== 'configure' && comparison && request && focus && run_) {
    if (stage === 'compare') view = <Workspace comparison={comparison} selected={selected} onSelect={(policy) => {
      if (policy !== selected) setReplay(undefined);
      setSelected(policy);
    }}
      focus={focus[selected]} setFocus={updateFocus(selected)} sourceContext={sourceContext} investigate={() => setStage('investigate')} />;
    else if (stage === 'investigate') view = <Diagnosis comparison={comparison} run={run_} focus={focus[selected]}
      setFocus={updateFocus(selected)} rewind={rewind} sourceContext={sourceContext} showTimeline={() => setStage('compare')} />;
    else if (replay) {
      const original = comparison.runs.find((item) => item.policy === replay.policy)!;
      view = <Branch key={replay.key} comparison={comparison} run={original} replay={replay} config={request} setReplay={setReplay} sourceContext={sourceContext}
        back={() => { setSelected(replay.policy); setStage('investigate'); }} />;
    }
  }
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="identity"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><strong>TradeStress</strong><span className="brand-context">WTI crude (CL) hedge workbench</span></div>
          <span className="synthetic">Synthetic market — hypothetical execution</span>
        </div>
      </header>
      <main>
        <nav className="stages" aria-label="Workflow">
          <ol>{stages.map(([id, label]) =>
            <li key={id}><button type="button" disabled={!available(id)} aria-current={stage === id ? 'step' : undefined}
              onClick={() => navigate(id)}>{label}</button></li>)}
          </ol>
        </nav>
        {view ?? (presets ? <Setup presets={presets} busy={busy} error={error} config={draft ?? presets.defaults}
          presetId={draftPreset} setPresetId={setDraftPreset}
          onChange={setDraft} onRun={run} /> :
          error ? <section className="panel"><p role="alert" className="error">{error}</p><button type="button" onClick={load}>Retry</button></section> :
          <p role="status">Loading simulation inputs…</p>)}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
