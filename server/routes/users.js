const express = require('express');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const { get, all, run } = require('../db');

const router = express.Router();
const JWT_SECRET = 'artist-tree-local-secret-2024-education-project';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.username = decoded.username;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.get('/:id', async (req, res) => {
  try {
    const user = await get('SELECT id, username, email, bio, avatar, created_at FROM users WHERE id = ?', [req.params.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const followerCount = await get('SELECT COUNT(*) as count FROM follows WHERE following_id = ?', [req.params.id]);
    const followingCount = await get('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?', [req.params.id]);
    const artCount = await get('SELECT COUNT(*) as count FROM arts WHERE user_id = ?', [req.params.id]);

    res.json({ ...user, followerCount: followerCount.count, followingCount: followingCount.count, artCount: artCount.count });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { bio, avatar } = req.body;
    await run('UPDATE users SET bio = ?, avatar = ? WHERE id = ?', [bio || '', avatar || '', req.userId]);
    res.json({ message: 'Profile updated' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.get('/:id/arts', async (req, res) => {
  try {
    const arts = await all(`
      SELECT a.*, u.username, u.avatar, c.name as category_name, c.icon as category_icon, c.color_3d
      FROM arts a
      JOIN users u ON a.user_id = u.id
      JOIN categories c ON a.category_id = c.id
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
    `, [req.params.id]);

    res.json(arts);
  } catch (err) {
    console.error('Get user arts error:', err);
    res.status(500).json({ error: 'Failed to get arts' });
  }
});

router.post('/:id/follow', auth, async (req, res) => {
  try {
    if (req.userId === req.params.id) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const existing = await get('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?', [req.userId, req.params.id]);

    if (existing) {
      await run('DELETE FROM follows WHERE follower_id = ? AND following_id = ?', [req.userId, req.params.id]);
      res.json({ message: 'Unfollowed', following: false });
    } else {
      await run('INSERT INTO follows (id, follower_id, following_id) VALUES (?, ?, ?)', [uuidv4(), req.userId, req.params.id]);
      res.json({ message: 'Followed', following: true });
    }
  } catch (err) {
    console.error('Follow error:', err);
    res.status(500).json({ error: 'Failed to follow' });
  }
});

router.get('/:id/following', auth, async (req, res) => {
  try {
    const follow = await get('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?', [req.userId, req.params.id]);
    res.json({ following: !!follow });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check follow status' });
  }
});

module.exports = { router, auth };
