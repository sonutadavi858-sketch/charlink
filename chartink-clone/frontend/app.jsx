import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import LiveChart from './components/LiveChart';
import Watchlist from './components/Watchlist';

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
const socket = io(BACKEND, { transports: ['websocket', 'polling'] });

export default function App() {
  const [watchlist, setWatchlist] = useState([]);
  const [market, setMarket] = useState({});

  useEffect(() => {
    socket.on('connect', () => console.log('socket connected', socket.id));
    socket.on('init', ({ watchlist }) => setWatchlist(watchlist || []));
    socket.on('market_update', data => {
      // merge incoming market updates
      setMarket(prev => ({ ...prev, ...data }));
    });
    return () => {
      socket.off('connect');
      socket.off('init');
      socket.off('market_update');
    };
  }, []);

  return (
    <div className="app">
      <header>
        <h1>Chartink-style Dashboard (Clone)</h1>
      </header>

      <div className="layout">
        <section className="left">
          <Watchlist market={market} />
        </section>

        <section className="right">
          {watchlist.slice(0, 4).map(symbol => (
            <div key={symbol} className="chartCard">
              <LiveChart symbol={symbol} market={market} />
            </div>
          ))}
        </section>
      </div>

      <footer>
        Demo mode: <strong>{import.meta.env.VITE_DEMO === 'true' ? 'ON' : 'OFF'}</strong>
      </footer>
    </div>
  );
}
