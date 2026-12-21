import { useEffect, useMemo, useRef, useState } from 'react';
import { createChart, createSeriesMarkers, CrosshairMode, LineSeries, LineStyle, LineType, type IChartApi, type ISeriesMarkersPluginApi, type SeriesMarker, type Time, type UTCTimestamp } from 'lightweight-charts';
import type { Run } from './api/schema';
import { clock, policyLabel, second } from './format';

const COLORS = { original: '#08766a', alternative: '#8556a8', mark: '#28455f' };
const asTime = (ns: number) => (ns / second) as UTCTimestamp;

export function Charts({ original, alternative, cursor, seek, forkTime }: {
  original: Run; alternative?: Run; cursor: number; seek: (time: number) => void; forkTime?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const markerSeries = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const eventsRef = useRef<SeriesMarker<UTCTimestamp>[]>([]);
  const seekRef = useRef(seek);
  seekRef.current = seek;
  const [visible, setVisible] = useState('');
  const marks = useMemo(() => new Map(original.snapshots.map((item) => [item.time_ns, item.mark_ticks])), [original]);

  useEffect(() => {
    if (!host.current) return;
    const chart = createChart(host.current, {
      autoSize: true,
      layout: { background: { color: '#ffffff' }, textColor: '#43566a', attributionLogo: true,
        panes: { separatorColor: '#d9e4e8', separatorHoverColor: '#b4cbd2', enableResize: false } },
      grid: { vertLines: { color: '#f1f4f6' }, horzLines: { color: '#edf2f4' } },
      crosshair: { mode: CrosshairMode.Hidden },
      // Keep the visible time range (fitted or user-zoomed) when the width changes; otherwise widening leaves a blank left area.
      timeScale: { timeVisible: true, secondsVisible: true, lockVisibleTimeRangeOnResize: true, fixLeftEdge: true, fixRightEdge: true,
        tickMarkFormatter: (time: number) => clock(time * second) },
      localization: { timeFormatter: (time: number) => clock(time * second) },
      rightPriceScale: { borderColor: '#dde7ea', minimumWidth: 81 },
    });
    chartRef.current = chart;
    const price = chart.addSeries(LineSeries, { color: COLORS.mark, lineWidth: 2, title: 'WTI USD/bbl', priceLineVisible: false }, 0);
    price.setData(Array.from(marks, ([time, value]) => ({ time: asTime(time), value: value / 100 })));

    const markerByTime = new Map<string, SeriesMarker<UTCTimestamp>>();
    for (const fill of original.fills) {
      markerByTime.set(`fill-${fill.time_ns}`, { time: asTime(fill.time_ns), position: 'belowBar', color: COLORS.original, shape: 'circle' });
    }
    for (const event of original.events) {
      if (event.kind === 'ioc_expire' || (event.kind === 'reference_update' && event.reason === 'shock')) {
        markerByTime.set(`${event.kind}-${event.time_ns}`, {
          time: asTime(event.time_ns), position: 'aboveBar', color: '#a04e29', shape: 'square',
          text: event.kind === 'reference_update' ? 'Shock' : undefined,
        });
      }
    }
    for (const decision of original.decisions) {
      if (decision.reason === 'no_bid') {
        markerByTime.set(`skip-${decision.time_ns}`, {
          time: asTime(decision.time_ns), position: 'belowBar', color: '#a04e29', shape: 'square',
        });
      }
    }
    markerByTime.set('decision', { time: asTime(original.decision_time_ns), position: 'belowBar', color: COLORS.mark,
      shape: 'arrowUp', text: 'First decision' });
    if (forkTime !== undefined) {
      markerByTime.set('fork', { time: asTime(forkTime), position: 'aboveBar', color: COLORS.alternative, shape: 'arrowDown', text: 'Fork' });
    }
    eventsRef.current = Array.from(markerByTime.values());
    markerSeries.current = createSeriesMarkers(price);

    const addRun = (run: Run, style: 'original' | 'alternative') => {
      const identity = style === 'original' ? 'Original' : 'Alternative';
      const pnl = chart.addSeries(LineSeries, { color: COLORS[style], lineWidth: 2, title: alternative ? `${identity} USD` : 'Net P&L USD',
        priceLineVisible: false, lineStyle: style === 'alternative' ? LineStyle.Dashed : LineStyle.Solid }, 1);
      const points = new Map(run.pnl_path.map((item) => [item.time_ns, item.net_pnl_cents]));
      pnl.setData(Array.from(points, ([time, value]) => ({ time: asTime(time), value: value / 100 })));
      if (alternative) {
        const contracts = chart.addSeries(LineSeries, { color: COLORS[style], lineWidth: 2, lineType: LineType.WithSteps,
          title: `${identity} CL`, priceFormat: { type: 'price', precision: 0, minMove: 1 },
          priceLineVisible: false, lineStyle: style === 'alternative' ? LineStyle.Dashed : LineStyle.Solid }, 2);
        const quantities = new Map(run.snapshots.map((item) => [item.time_ns, item.filled_contracts]));
        contracts.setData(Array.from(quantities, ([time, value]) => ({ time: asTime(time), value })));
      }
    };
    addRun(original, 'original');
    if (alternative) addRun(alternative, 'alternative');
    chart.timeScale().fitContent();
    chart.subscribeClick(({ time }) => { if (typeof time === 'number') seekRef.current(time * second); });
    // Input: visible time range | Action: publish it as readable text | Output: none
    const show = (range: { from: Time; to: Time } | null) =>
      setVisible(range ? `${clock(Number(range.from) * second)}–${clock(Number(range.to) * second)}` : '');
    chart.timeScale().subscribeVisibleTimeRangeChange(show);
    show(chart.timeScale().getVisibleRange());
    // Expose the logical range (bar indexes) for layout checks: a negative start means blank space before 00:00.
    chart.timeScale().subscribeVisibleLogicalRangeChange((logical) => {
      if (logical && host.current) Object.assign(host.current.dataset, { logicalFrom: logical.from.toFixed(2), logicalTo: logical.to.toFixed(2) });
    });
    return () => {
      markerSeries.current = null;
      chartRef.current = null;
      chart.remove();
    };
  }, [original, alternative, forkTime, marks]);

  useEffect(() => {
    const time = Array.from(marks.keys()).findLast((item) => item <= cursor);
    if (time !== undefined) {
      const cursorMarker: SeriesMarker<UTCTimestamp> = {
        time: asTime(time), position: 'inBar', color: '#243b50', shape: 'circle',
      };
      markerSeries.current?.setMarkers([...eventsRef.current, cursorMarker].sort((a, b) => a.time - b.time));
    }
  }, [cursor, marks, alternative, forkTime]);

  return (
    <>
      <div className="chart-toolbar">
        <p>Elapsed time · <span className="chart-range">Visible {visible || '—'} of 00:00–{clock(original.deadline_ns)}</span></p>
        <button type="button" title="Show full simulation" onClick={() => chartRef.current?.timeScale().fitContent()}>Reset zoom</button>
      </div>
      <div className="chart-key"><span>Top · WTI reference (USD/bbl)</span><span>{alternative ? 'Middle' : 'Bottom'} · Net P&amp;L (USD)</span>
        {alternative && <span>Bottom · Filled contracts (CL)</span>}
      </div>
      {alternative && <div className="chart-key chart-lines">
        <span><i className="original" aria-hidden="true" />Original · {policyLabel[original.policy]} (solid)</span>
        <span><i className="alternative" aria-hidden="true" />Alternative · {policyLabel[alternative.policy]} (dashed)</span>
      </div>}
      <div className={alternative ? 'chart chart-branch' : 'chart'} ref={host} role="group"
        aria-label={alternative ? 'Synchronized original and alternative reference price, P&L and filled contracts through time' : 'WTI reference price and marked net P&L through time'} />
      <div className="chart-footer"><p className="muted">{alternative ? 'Original events · ' : ''}Circle: fill · Square above: IOC remainder · Square below: no bid</p>
        <p className="chart-credit">Charts by <a href="https://www.tradingview.com/">TradingView</a></p></div>
    </>
  );
}
