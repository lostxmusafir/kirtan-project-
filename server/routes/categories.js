const express = require('express');
const { get, all } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const categories = await all('SELECT * FROM categories ORDER BY name');
    res.json(categories);
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ error: 'Failed to get categories' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const category = await get('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    if (!category) return res.status(404).json({ error: 'Category not found' });

    const artCount = await get('SELECT COUNT(*) as count FROM arts WHERE category_id = ?', [req.params.id]);
    res.json({ ...category, artCount: artCount.count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get category' });
  }
});

router.get('/:id/arts', async (req, res) => {
  try {
    const { phase } = req.query;
    let query = `
      SELECT a.*, u.username, u.avatar, c.name as category_name, c.icon as category_icon, c.color_3d,
        (SELECT COUNT(*) FROM likes WHERE art_id = a.id) as likes_count,
        (SELECT COUNT(*) FROM comments WHERE art_id = a.id) as comments_count
      FROM arts a
      JOIN users u ON a.user_id = u.id
      JOIN categories c ON a.category_id = c.id
      WHERE a.category_id = ?
    `;
    const params = [req.params.id];

    if (phase) { query += ' AND a.phase = ?'; params.push(phase); }

    query += ' ORDER BY a.created_at DESC';

    const arts = await all(query, params);
    res.json(arts);
  } catch (err) {
    console.error('Get category arts error:', err);
    res.status(500).json({ error: 'Failed to get arts' });
  }
});

module.exports = router;
