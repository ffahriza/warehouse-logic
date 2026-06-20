const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, brand, project, materialType } = req.query;
    const params = [];
    let query = `
      SELECT so.id, so.transaction_date, so.code, so.name, so.brand,
             so.qty, so.unit, so.project, so.created_at, c.category
      FROM stock_out so
      LEFT JOIN catalog c
        ON c.code COLLATE utf8mb4_general_ci = so.code COLLATE utf8mb4_general_ci
      WHERE 1=1
    `;

    if (search) {
      query += ' AND (so.code LIKE ? OR so.name LIKE ? OR so.brand LIKE ? OR so.project LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (brand) {
      query += ' AND so.brand = ?';
      params.push(brand);
    }

    if (project) {
      query += ' AND so.project = ?';
      params.push(project);
    }

    if (materialType === 'main') {
      query += ' AND c.category LIKE ?';
      params.push('%Main%');
    } else if (materialType === 'installation') {
      query += ' AND c.category LIKE ?';
      params.push('%Installation%');
    }

    query += ' ORDER BY so.transaction_date DESC, so.created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows.map((row) => ({
      ...row,
      date: row.transaction_date
        ? new Date(row.transaction_date).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })
        : ''
    })));
  } catch (error) {
    console.error('Get stock out error:', error);
    res.status(500).json({ error: 'Failed to fetch stock out records' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { date, catalogId, qty, project } = req.body;

    if (!date || !catalogId || !qty) {
      return res.status(400).json({ error: 'Date, catalogId, and qty are required' });
    }

    await pool.query(
      'CALL sp_stock_out(?, ?, ?, ?, ?)',
      [date, Number(catalogId), Number(qty), project || '', req.user.id]
    );

    res.status(201).json({ success: true, message: 'Stock out recorded successfully' });
  } catch (error) {
    console.error('Stock out error:', error);

    if (error.sqlMessage && error.sqlMessage.includes('Insufficient stock')) {
      return res.status(400).json({ error: 'Insufficient stock available' });
    }

    res.status(500).json({ error: 'Failed to record stock out' });
  }
});

module.exports = router;
