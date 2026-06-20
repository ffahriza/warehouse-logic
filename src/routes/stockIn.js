const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

function normalizeDate(date) {
  if (!date) return null;

  if (date.includes('/')) {
    const [month, day, year] = date.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  return date;
}

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, brand, supplier, project, materialType } = req.query;
    const params = [];
    let query = `
      SELECT id, transaction_date, code, name, brand, qty,
             po_number, do_number, project, supplier, material_type,
             created_at
      FROM stock_in
      WHERE 1=1
    `;

    if (search) {
      query += ' AND (code LIKE ? OR name LIKE ? OR brand LIKE ? OR project LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (brand) {
      query += ' AND brand = ?';
      params.push(brand);
    }

    if (supplier) {
      query += ' AND supplier = ?';
      params.push(supplier);
    }

    if (project) {
      query += ' AND project = ?';
      params.push(project);
    }

    if (materialType) {
      query += ' AND material_type = ?';
      params.push(materialType);
    }

    query += ' ORDER BY transaction_date DESC, created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows.map((row) => ({
      ...row,
      date: row.transaction_date
        ? new Date(row.transaction_date).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })
        : '',
      poNumber: row.po_number,
      doNumber: row.do_number
    })));
  } catch (error) {
    console.error('Get stock in error:', error);
    res.status(500).json({ error: 'Failed to fetch stock in records' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      date,
      code,
      name,
      brand,
      qty,
      poNumber,
      doNumber,
      project,
      supplier,
      materialType,
      unit = 'Unit',
      category
    } = req.body;

    if (!date || !code || !name || !brand || !qty || !supplier || !materialType) {
      return res.status(400).json({ error: 'Missing required stock-in fields' });
    }

    const materialCategory = category || (materialType === 'installation' ? 'Installation Material' : 'Main Material');

    await pool.query(
      'CALL sp_stock_in(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        normalizeDate(date),
        code,
        name,
        brand,
        Number(qty),
        poNumber || null,
        doNumber || null,
        project || '',
        supplier,
        materialType,
        unit,
        materialCategory,
        req.user.id
      ]
    );

    res.status(201).json({ success: true, message: 'Stock in recorded successfully' });
  } catch (error) {
    console.error('Stock in error:', error);
    res.status(500).json({ error: 'Failed to record stock in' });
  }
});

router.get('/po-numbers', authenticateToken, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DISTINCT po_number FROM stock_in WHERE po_number IS NOT NULL AND po_number != "" ORDER BY po_number');
    res.json(rows.map((row) => row.po_number));
  } catch (error) {
    console.error('Get PO numbers error:', error);
    res.status(500).json({ error: 'Failed to fetch PO numbers' });
  }
});

router.get('/do-numbers', authenticateToken, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DISTINCT do_number FROM stock_in WHERE do_number IS NOT NULL AND do_number != "" ORDER BY do_number');
    res.json(rows.map((row) => row.do_number));
  } catch (error) {
    console.error('Get DO numbers error:', error);
    res.status(500).json({ error: 'Failed to fetch DO numbers' });
  }
});

module.exports = router;
