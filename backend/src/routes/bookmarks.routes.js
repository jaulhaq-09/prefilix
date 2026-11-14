const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/auth.middleware');

const router = express.Router();

// All bookmark routes require authentication
router.use(authenticateToken);

// GET /api/bookmarks
router.get('/', (req, res) => {
  try {
    const bookmarks = db.prepare(`
      SELECT * FROM bookmarks
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id);

    return res.json({ success: true, count: bookmarks.length, bookmarks });
  } catch (err) {
    console.error('Error fetching bookmarks:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve bookmarks.' });
  }
});

// POST /api/bookmarks
router.post('/', (req, res) => {
  try {
    const { title, url, category, notes } = req.body;

    if (!title || !url) {
      return res.status(400).json({ success: false, message: 'Title and URL are required.' });
    }

    // Check if already bookmarked by this user
    const existing = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND url = ?').get(req.user.id, url.trim());
    if (existing) {
      return res.status(409).json({ success: false, message: 'URL is already in your bookmarks.' });
    }

    const result = db.prepare(`
      INSERT INTO bookmarks (user_id, title, url, category, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(req.user.id, title.trim(), url.trim(), category ? category.trim() : '', notes ? notes.trim() : '');

    const newBookmark = db.prepare('SELECT * FROM bookmarks WHERE id = ?').get(Number(result.lastInsertRowid));
    return res.status(201).json({ success: true, message: 'Bookmark saved!', bookmark: newBookmark });
  } catch (err) {
    console.error('Error saving bookmark:', err);
    return res.status(500).json({ success: false, message: 'Failed to save bookmark.' });
  }
});

// DELETE /api/bookmarks/:id
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM bookmarks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Bookmark not found or unauthorized.' });
    }

    return res.json({ success: true, message: 'Bookmark removed.' });
  } catch (err) {
    console.error('Error deleting bookmark:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete bookmark.' });
  }
});

module.exports = router;
