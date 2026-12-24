import type { ScenarioConfig } from './api/schema';
import { money, perBarrel } from './format';

type Observation = { date: string; ticks: number };
type Source = { label: string; href: string };
type Evidence = {
  label: string;
  eventDate: string;
  earlier: Observation;
  later: Observation;
  eventSource: Source;
  sessionSource?: Source;
  context: string;
};

function historicalPreset(evidence: Evidence) {
  const changeTicks = evidence.later.ticks - evidence.earlier.ticks;
  return {
    ...evidence, changeTicks,
    config: {
      scenario: 'inventory_shock',
      initial_price_ticks: evidence.earlier.ticks,
      shock_direction: changeTicks > 0 ? 'up' : 'down',
      shock_size_ticks: Math.abs(changeTicks),
    } satisfies ScenarioConfig,
    priceSource: { label: 'EIA daily futures prices', href: 'https://www.eia.gov/dnav/pet/hist/rclc1d.htm' },
    caveat: 'The two observations set the starting reference and midpoint shock. The model generates the intraday price path, depth and fills. The daily move can reflect several market factors.',
  };
}

export const historicalPresets = {
  'opec-2023-04-02': historicalPreset({
    label: 'OPEC+ production cuts', eventDate: '2 April 2023',
    earlier: { date: '31 March 2023', ticks: 7567 }, later: { date: '3 April 2023', ticks: 8042 },
    eventSource: { label: 'OPEC announcement', href: 'https://www.opec.org/pr-detail/63-03-apr-2023.html' },
    context: 'OPEC’s 3 April statement records the previous day’s announcement of voluntary production cuts.',
  }),
  'spr-2022-03-31': historicalPreset({
    label: 'US oil reserve release', eventDate: '31 March 2022',
    earlier: { date: '30 March 2022', ticks: 10782 }, later: { date: '31 March 2022', ticks: 10028 },
    eventSource: {
      label: 'US Department of Energy statement',
      href: 'https://www.energy.gov/articles/statement-us-secretary-energy-jennifer-m-granholm-president-bidens-historic-response',
    },
    context: 'The US announced an emergency Strategic Petroleum Reserve release of one million barrels per day for six months.',
  }),
  'banking-2023-03-14': historicalPreset({
    label: 'Banking sector turmoil', eventDate: '14 March 2023',
    earlier: { date: '13 March 2023', ticks: 7480 }, later: { date: '14 March 2023', ticks: 7133 },
    eventSource: { label: 'IEA Oil Market Report', href: 'https://www.iea.org/reports/oil-market-report-april-2023' },
    sessionSource: {
      label: '14 March market session report',
      href: 'https://www.businesstimes.com.sg/international/oil-falls-three-month-low-inflation-worries-us-bank-shutdowns',
    },
    context: 'The IEA describes financial instability and risk-off trading around the mid-March banking turmoil.',
  }),
};
export type HistoricalPresetId = keyof typeof historicalPresets;

export function matchesPreset(config: ScenarioConfig, id: HistoricalPresetId) {
  const expected = historicalPresets[id].config;
  return config.scenario === expected.scenario
    && config.initial_price_ticks === expected.initial_price_ticks
    && config.shock_direction === expected.shock_direction
    && config.shock_size_ticks === expected.shock_size_ticks;
}

const changePercent = new Intl.NumberFormat('en-US', {
  style: 'percent', signDisplay: 'always', minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export function HistoricalContext({ id, expanded = false }: { id: HistoricalPresetId; expanded?: boolean }) {
  const { label, eventDate, earlier, later, changeTicks, eventSource, priceSource, sessionSource, context, caveat } = historicalPresets[id];
  const details = <>
    <p className="context">{context} {caveat}</p>
    {sessionSource && <p className="context"><a href={sessionSource.href}>{sessionSource.label}</a></p>}
  </>;
  const observations = <>
    {expanded && <p><strong>{label}</strong> · {eventDate}</p>}
    <p className="context">Daily front-month WTI futures (USD/bbl)<br />
      {earlier.date} {money(earlier.ticks)} · {later.date} {money(later.ticks)}</p>
    <p className="context">Observed change {perBarrel(changeTicks)} ({changePercent.format(changeTicks / earlier.ticks)})</p>
    <p className="context"><a href={eventSource.href}>{eventSource.label}</a> · <a href={priceSource.href}>{priceSource.label}</a></p>
  </>;
  return expanded
    ? <section className="panel setup-context" aria-labelledby="historical-heading">
      <h2 id="historical-heading">Historically informed simulation</h2>
      <div className="historical-context">{observations}</div>
      <details><summary>About this simulation</summary>{details}</details>
    </section>
    : <details className="historical-context">
      <summary>Historically informed simulation · {label} · {eventDate}</summary>
      {observations}
      {details}
    </details>;
}
