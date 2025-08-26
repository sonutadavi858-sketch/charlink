import React from 'react';

export default function Watchlist({ market }) {
  const symbols = Object.keys(market);
  return (
    <table className="watchlist">
      <thead>
        <tr><th>Symbol</th><th>Price</th><th>Change</th></tr>
      </thead>
      <tbody>
        {symbols.length === 0 ? (
          <tr><td colSpan="3">No data yet (start the backend)</td></tr>
        ) : (
          symbols.map(sym => {
            const item = market[sym] || {};
            const price = item.price ?? '—';
            const prev = item.prev ?? null;
            const change = (prev && price) ? (price - prev).toFixed(2) : '—';
            const pct = (prev && price) ? (((price - prev) / prev) * 100).toFixed(2) + '%' : '';
            const cls = (prev && price) ? (price >= prev ? 'up' : 'down') : '';
            return (
              <tr key={sym}>
                <td>{sym}</td>
                <td>{price}</td>
                <td className={cls}>{change === '—' ? '—' : `${change} (${pct})`}</td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}
