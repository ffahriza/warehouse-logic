require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');
const catalogRoutes = require('./routes/catalog');
const stockInRoutes = require('./routes/stockIn');
const stockOutRoutes = require('./routes/stockOut');

const app = express();
const PORT = process.env.PORT || '';

app.use(cors({
  origin: process.env.CORS_ORIGIN || '',
  credentials: true
}));
app.use(express.json());

app.use('/api/catalog', catalogRoutes);
app.use('/api/stock-in', stockInRoutes);
app.use('/api/stock-out', stockOutRoutes);

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (_error) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.listen(PORT, () => {
  console.log(`Stock API listening on http://localhost:${PORT}`);
});
