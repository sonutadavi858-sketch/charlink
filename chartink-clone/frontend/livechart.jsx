import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

Chart.register(LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

export default function LiveChart({ symbol, market }) {
  const [series, setSeries] = useState([]);

  useEffect(() => {
    // whenever market updates, append a point for this symbol
    const id = setInterval(() => {
      const entry = (market[symbol] && market[symbol].price) ?? null;
      if (entry != null) {
        setSeries(prev => {
          const next = [...prev.slice(-59), { t: new Date().toLocaleTimeString(), y: entry }];
          return next;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [market, symbol]);

  const data = {
    labels: series.map(p => p.t),
    datasets: [
      {
        label: symbol,
        data: series.map(p => p.y),
        tension: 0.2,
        pointRadius: 0
      }
    ]
  };

  return (
    <div>
      <h3>{symbol}</h3>
      <Line data={data} options={{ animation: false, plugins: { legend: { display: false } } }} />
    </div>
  );
}
