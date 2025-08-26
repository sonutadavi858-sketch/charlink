require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const fetcher = require('./fetcher');

const PORT = process.env.PORT || 4000;
const POLL_MS = parseInt(process.env.POLL_INTERVAL_MS || '5000', 10);
const WATCHLIST = (process.env.WATCHLIST || 'RELIANCE,TCS,INFY').split(',');

const app = express();
app.use(cors());
app.get('/', (req, res) => res.send('Chartink-clone backend OK'));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', socket => {
  console.log('Client connected', socket.id);
  // send initial watchlist
  socket.emit('init', { watchlist: WATCHLIST });
  socket.on('disconnect', () => console.log('Client disconnected', socket.id));
});

let lastData = {};
async function pollLoop() {
  try {
    const prices = await fetcher.fetchBatch(WATCHLIST);
    const payload = {};
    for (const s of WATCHLIST) {
      const p = prices[s] ?? null;
      const prev = lastData[s] ?? null;
      payload[s] = { price: p, prev };
      lastData[s] = p;
    }
    io.emit('market_update', payload);
  } catch (err) {
    console.error('Poll error:', err.message || err);
  } finally {
    setTimeout(pollLoop, POLL_MS);
  }
}
pollLoop();

server.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
