const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { get, all, run } = require('../db');
const { auth } = require('./users');

const router = express.Router();

router.get('/art/:artId', async (req, res) => {
  try {
    const comments = await all(`
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.art_id = ?
      ORDER BY c.created_at DESC
    `, [req.params.artId]);
    res.json(comments);
  } catch (err) {
    console.error('Get comments error:', err);
    res.status(500).json({ error: 'Failed to get comments' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { art_id, text } = req.body;
    if (!art_id || !text) return res.status(400).json({ error: 'Art ID and text are required' });

    const id = uuidv4();
    await run('INSERT INTO comments (id, art_id, user_id, text) VALUES (?, ?, ?, ?)', [id, art_id, req.userId, text]);

    const comment = await get(`
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [id]);

    res.status(201).json(comment);
  } catch (err) {
    console.error('Create comment error:', err);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await get('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.user_id !== req.userId) return res.status(403).json({ error: 'Not authorized' });

    await run('DELETE FROM comments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

module.exports = router;
