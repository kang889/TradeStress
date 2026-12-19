import { useId } from 'react';
import type { Book } from './api/schema';
import { clock, money, number } from './format';

export function OrderBook({ book, time, preDecision, inline }: {
  book: Book; time: number; preDecision?: boolean; inline?: boolean;
}) {
  const title = useId();
  const bid = book.best_bid_ticks;
  const ask = book.best_ask_ticks;
  return (
    <section className={inline ? 'inline-book' : 'depth-panel'} aria-labelledby={title}>
      <div className="section-heading">
        {inline ? <h3 id={title}>Pre-decision book</h3> : <h3 id={title}>Order book</h3>}
        <span className="mono">{clock(time)}</span>
      </div>
      <p className="muted">{preDecision ? 'Immediately before the order decision' : 'After all events at this second; an order may have consumed bids that existed before it'}</p>
      <table className="depth">
        <thead><tr><th scope="col">Bid CL</th><th scope="col">Bid $/bbl</th><th scope="col">Ask $/bbl</th><th scope="col">Ask CL</th></tr></thead>
        <tbody>{Array.from({ length: Math.max(1, book.bids.length, book.asks.length) }, (_, i) => {
          const buy = book.bids[i];
          const sell = book.asks[i];
          return <tr key={i}><td>{buy ? number(buy.qty) : '—'}</td><td className="positive">{buy ? money(buy.price_ticks) : '—'}</td>
            <td className="ask">{sell ? money(sell.price_ticks) : '—'}</td><td>{sell ? number(sell.qty) : '—'}</td></tr>;
        })}</tbody>
      </table>
      <div className="book-foot"><span>{bid === null && ask === null ? 'No bid or ask' : bid === null ? 'No bid' : ask === null ? 'No ask' : 'Spread'}</span>
        <strong>{bid !== null && ask !== null ? `${ask - bid} ticks` : '—'}</strong></div>
    </section>
  );
}
