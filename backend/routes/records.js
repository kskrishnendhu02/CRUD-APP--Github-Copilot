const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes are JWT protected
router.use(auth);

// POST /api/records
router.post('/', async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await pool.query(
      `INSERT INTO records (user_id, title, description, category, priority)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, title.trim(), description || null, category || null, priority || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create record error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/records
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM records WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Fetch records error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/records/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, priority } = req.body;

    const result = await pool.query(
      `UPDATE records
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           category = COALESCE($3, category),
           priority = COALESCE($4, priority)
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [title, description, category, priority, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update record error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/records/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM records WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete record error:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
