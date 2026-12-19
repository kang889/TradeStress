import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Checkpoint, Comparison, FixtureRequest, Presets, Run, ScenarioConfig } from './api/schema';
import { compare, getPresets } from './api/client';
import { Branch } from './Branch';
import { Setup } from './Setup';
import { Workspace } from './Workspace';
import './style.css';

function App() {
  const [presets, setPresets] = useState<Presets>();
  const [comparison, setComparison] = useState<Comparison>();
  const [request, setRequest] = useState<ScenarioConfig | FixtureRequest>();
  const [selected, setSelected] = useState<Run['policy']>('immediate');
  const [point, setPoint] = useState<Checkpoint>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function load() {
    setError('');
    void getPresets().then(setPresets).catch(() => setError('The simulator could not load. Check that the local API is running.'));
  }
  useEffect(load, []);
  useEffect(() => {
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
  }, [comparison, point, presets]);

  async function run(config: ScenarioConfig | FixtureRequest) {
    setBusy(true);
    setError('');
    try {
      setComparison(await compare(config));
      setRequest(config);
      setSelected('immediate');
      setPoint(undefined);
      window.scrollTo(0, 0);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The comparison failed.');
    } finally {
      setBusy(false);
    }
  }

  const original = comparison?.runs.find((item) => item.policy === selected);
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="identity"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><strong>TradeStress</strong><span className="brand-context">WTI hedge workbench</span></div>
          <span className="synthetic">Synthetic market — hypothetical execution</span>
        </div>
      </header>
      <main>
        <nav className="stages" aria-label="Workflow">
          <button type="button" aria-current={!comparison ? 'step' : undefined} onClick={() => {
            setComparison(undefined); setPoint(undefined); setError('');
          }}>Configure</button>
          <span aria-hidden="true">→</span>
          <button type="button" disabled={!comparison} aria-current={comparison && !point ? 'step' : undefined}
            onClick={() => { setPoint(undefined); window.scrollTo(0, 0); }}>Compare</button>
          <span aria-hidden="true">→</span>
          <button type="button" disabled={!comparison || Boolean(point)} aria-current={undefined}
            onClick={() => { setPoint(undefined); document.getElementById('diagnosis-heading')?.scrollIntoView({ block: 'start' }); }}>Investigate</button>
          <span aria-hidden="true">→</span>
          <button type="button" disabled={!point} aria-current={point ? 'step' : undefined}
            onClick={() => window.scrollTo(0, 0)}>Replay</button>
        </nav>

        {comparison && original && request && point ? <Branch comparison={comparison} run={original} point={point}
          config={request} back={() => { setPoint(undefined); window.scrollTo(0, 0); }} /> :
          comparison ? <Workspace comparison={comparison} selected={selected} onSelect={setSelected}
            rewind={(checkpoint) => { setPoint(checkpoint); window.scrollTo(0, 0); }} /> :
          presets ? <Setup presets={presets} busy={busy} error={error}
            initial={request && !('fixture' in request) ? request : presets.defaults} onRun={(config) => void run(config)} /> :
          error ? <section className="panel"><p role="alert" className="error">{error}</p><button type="button" onClick={load}>Retry</button></section> :
          <p role="status">Loading simulation inputs…</p>}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
