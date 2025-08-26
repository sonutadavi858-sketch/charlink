// fetcher.js - simple wrapper that either simulates prices (DEMO) or polls TwelveData quote endpoint.
// Extend to support other APIs (Finnhub / Alpha Vantage) as needed.

const axios = require('axios');

let last = {};
const DEMO = (process.env.DEMO === 'true') || !process.env.TWELVE_API_KEY;

async function fetchBatch(symbols) {
  if (DEMO) {
    return simulate(symbols);
  }
  // Using Twelve Data quote endpoint (simple polling).
  // Note: TwelveData free plan has limited credits and may not include all markets; see their docs.
  const out = {};
  for (const s of symbols) {
    try {
      const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(s)}&apikey=${process.env.TWELVE_API_KEY}`;
      const resp = await axios.get(url, { timeout: 8000 });
      if (resp.data && resp.data.price) out[s] = Number(resp.data.price);
      else out[s] = null;
    } catch (err) {
      out[s] = null;
    }
  }
  return out;
}

function simulate(symbols) {
  const out = {};
  for (const s of symbols) {
    const prev = last[s] ?? (Math.random() * 2000 + 50);
    // small random walk
    const next = +(prev * (1 + (Math.random() - 0.5) / 200)).toFixed(2);
    last[s] = next;
    out[s] = next;
  }
  return out;
}

module.exports = { fetchBatch };
