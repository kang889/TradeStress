import { money, signed } from './format';

const earlier = 7567;
const later = 8042;

export const opecPreset = {
  scenario: 'inventory_shock',
  initial_price_ticks: earlier,
  shock_direction: 'up',
  shock_size_ticks: later - earlier,
} as const;

export const opecTitle = 'OPEC+ production cuts — 2 April 2023';

export function HistoricalContext({ expanded = false }: { expanded?: boolean }) {
  const observations = <>
    <p className="context">Daily front-month WTI futures (USD/bbl): 31 March 2023 {money(earlier)} · 3 April 2023 {money(later)} · change {signed(opecPreset.shock_size_ticks)}.</p>
    <p className="context">The simulation starts at {money(earlier)}/bbl and uses the daily difference at its scheduled shock. Intraday prices, depth and fills are synthetic.</p>
    <p className="context"><a href="https://www.opec.org/pr-detail/63-03-apr-2023.html">OPEC announcement</a> · <a href="https://www.eia.gov/dnav/pet/hist/rclc1d.htm">EIA daily futures prices</a></p>
  </>;
  return expanded
    ? <div className="historical-context"><strong>Historically informed simulation</strong>{observations}</div>
    : <details className="historical-context">
      <summary>Historically informed simulation · {opecTitle}</summary>
      {observations}
    </details>;
}
