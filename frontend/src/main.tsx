import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Checkpoint, Comparison, FixtureRequest, Presets, ScenarioConfig } from './api/schema';
import { compare, getPresets } from './api/client';
import { Branch } from './Branch';
import { Diagnosis } from './Diagnosis';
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
  const [stage, setStage] = useState<Stage>('configure');
  const [selected, setSelected] = useState<Policy>('immediate');
  const [focus, setFocus] = useState<Record<Policy, Focus>>();
  const [replay, setReplay] = useState<Replay>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function load() {
    setError('');
    void getPresets().then(setPresets).catch(() => setError('The simulator could not load. Check that the local API is running.'));
  }
  useEffect(load, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
  }, [stage, presets]);

  async function run(config: ScenarioConfig | FixtureRequest) {
    setBusy(true);
    setError('');
    try {
      const result = await compare(config);
      setComparison(result);
      setRequest(config);
      setSelected('immediate');
      setFocus(initialFocus(result));
      setReplay(undefined);
      setStage('compare');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The comparison failed.');
    } finally {
      setBusy(false);
    }
  }

  const available = (item: Stage) => item === 'configure' || (item === 'replay' ? Boolean(replay) : Boolean(comparison));
  const run_ = comparison?.runs.find((item) => item.policy === selected);
  const updateFocus = (policy: Policy) => (change: Partial<Focus>) =>
    setFocus((current) => current && { ...current, [policy]: { ...current[policy], ...change } });
  function rewind(point: Checkpoint) {
    setReplay((current) => current && current.policy === selected && current.point.checkpoint_id === point.checkpoint_id
      ? current : { policy: selected, point, alternate: policies.find((item) => item !== selected)! });
    setStage('replay');
  }

  let view;
  if (stage !== 'configure' && comparison && request && focus && run_) {
    if (stage === 'compare') view = <Workspace comparison={comparison} selected={selected} onSelect={setSelected}
      focus={focus[selected]} setFocus={updateFocus(selected)} investigate={() => setStage('investigate')} />;
    else if (stage === 'investigate') view = <Diagnosis comparison={comparison} run={run_} focus={focus[selected]}
      setFocus={updateFocus(selected)} rewind={rewind} showTimeline={() => setStage('compare')} />;
    else if (replay) {
      const original = comparison.runs.find((item) => item.policy === replay.policy)!;
      view = <Branch comparison={comparison} run={original} replay={replay} config={request} setReplay={setReplay}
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
              onClick={() => { setError(''); setStage(id); }}>{label}</button></li>)}
          </ol>
        </nav>
        {view ?? (presets ? <Setup presets={presets} busy={busy} error={error} initial={draft ?? presets.defaults}
          onChange={setDraft} onRun={(config) => void run(config)} /> :
          error ? <section className="panel"><p role="alert" className="error">{error}</p><button type="button" onClick={load}>Retry</button></section> :
          <p role="status">Loading simulation inputs…</p>)}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
