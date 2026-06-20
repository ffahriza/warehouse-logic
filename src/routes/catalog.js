const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, category, brand, materialType } = req.query;
    const params = [];
    let query = `
      SELECT id, code, category, name, brand, location,
             open_stock, stock_in, stock_out, on_hold,
             balance_stock, unit, notes, updated_at
      FROM catalog
      WHERE 1=1
    `;

    if (search) {
      query += ' AND (code LIKE ? OR name LIKE ? OR brand LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (brand) {
      query += ' AND brand = ?';
      params.push(brand);
    }

    if (materialType === 'main') {
      query += ' AND category LIKE ?';
      params.push('%Main%');
    } else if (materialType === 'installation') {
      query += ' AND category LIKE ?';
      params.push('%Installation%');
    }

    query += ' ORDER BY code';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Get catalog error:', error);
    res.status(500).json({ error: 'Failed to fetch catalog' });
  }
});

router.get('/available', authenticateToken, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM catalog WHERE balance_stock > 0 ORDER BY code');
    res.json(rows);
  } catch (error) {
    console.error('Get available catalog error:', error);
    res.status(500).json({ error: 'Failed to fetch available items' });
  }
});

module.exports = router;
