const express = require('express');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const path = require('path');
const { get, all, run } = require('../db');
const { auth } = require('./users');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|mp4|webm|mov|pdf/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext || mime) cb(null, true);
    else cb(new Error('Invalid file type'));
  }
});

router.get('/', async (req, res) => {
  try {
    const { category, phase, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT a.*, u.username, u.avatar, c.name as category_name, c.icon as category_icon, c.color_3d,
        (SELECT COUNT(*) FROM likes WHERE art_id = a.id) as likes_count,
        (SELECT COUNT(*) FROM comments WHERE art_id = a.id) as comments_count
      FROM arts a
      JOIN users u ON a.user_id = u.id
      JOIN categories c ON a.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category) { query += ' AND a.category_id = ?'; params.push(category); }
    if (phase) { query += ' AND a.phase = ?'; params.push(phase); }

    query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const arts = await all(query, params);
    res.json(arts);
  } catch (err) {
    console.error('Get arts error:', err);
    res.status(500).json({ error: 'Failed to get arts' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const art = await get(`
      SELECT a.*, u.username, u.avatar, u.id as user_id, c.name as category_name, c.icon as category_icon, c.color_3d
      FROM arts a
      JOIN users u ON a.user_id = u.id
      JOIN categories c ON a.category_id = c.id
      WHERE a.id = ?
    `, [req.params.id]);

    if (!art) return res.status(404).json({ error: 'Art not found' });
    res.json(art);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get art' });
  }
});

router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const { title, description, category_id, phase } = req.body;

    if (!title || !category_id || !req.file) {
      return res.status(400).json({ error: 'Title, category, and file are required' });
    }

    const id = uuidv4();
    const fileType = req.file.mimetype.startsWith('video') ? 'video' : 'image';

    await run(
      `INSERT INTO arts (id, user_id, category_id, title, description, file_path, file_type, phase)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, req.userId, category_id, title, description || '', req.file.filename, fileType, phase || 'Beginner']
    );

    const art = await get(`
      SELECT a.*, u.username, u.avatar, c.name as category_name, c.icon as category_icon, c.color_3d
      FROM arts a
      JOIN users u ON a.user_id = u.id
      JOIN categories c ON a.category_id = c.id
      WHERE a.id = ?
    `, [id]);

    res.status(201).json(art);
  } catch (err) {
    console.error('Create art error:', err);
    res.status(500).json({ error: 'Failed to create art' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const art = await get('SELECT * FROM arts WHERE id = ?', [req.params.id]);
    if (!art) return res.status(404).json({ error: 'Art not found' });
    if (art.user_id !== req.userId) return res.status(403).json({ error: 'Not authorized' });

    await run('DELETE FROM arts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Art deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete art' });
  }
});

router.post('/:id/like', auth, async (req, res) => {
  try {
    const existing = await get('SELECT id FROM likes WHERE art_id = ? AND user_id = ?', [req.params.id, req.userId]);

    if (existing) {
      await run('DELETE FROM likes WHERE art_id = ? AND user_id = ?', [req.params.id, req.userId]);
      res.json({ liked: false });
    } else {
      await run('INSERT INTO likes (id, art_id, user_id) VALUES (?, ?, ?)', [uuidv4(), req.params.id, req.userId]);
      res.json({ liked: true });
    }
  } catch (err) {
    console.error('Like error:', err);
    res.status(500).json({ error: 'Failed to like' });
  }
});

router.get('/:id/liked', auth, async (req, res) => {
  try {
    const like = await get('SELECT id FROM likes WHERE art_id = ? AND user_id = ?', [req.params.id, req.userId]);
    res.json({ liked: !!like });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check like status' });
  }
});

module.exports = router;
