const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/auth.middleware');

const router = express.Router();

// GET /api/people/categories
router.get('/categories', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(p.id) as item_count
      FROM categories c
      LEFT JOIN people p ON c.slug = p.category_slug
      GROUP BY c.id
      ORDER BY c.id ASC
    `).all();

    return res.json({ success: true, categories });
  } catch (err) {
    console.error('Error fetching categories:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve categories.' });
  }
});

// GET /api/people
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;
    let query = 'SELECT p.*, c.name as category_name FROM people p JOIN categories c ON p.category_slug = c.slug';
    const params = [];
    const conditions = [];

    if (category && category.trim()) {
      conditions.push('p.category_slug = ?');
      params.push(category.trim().toLowerCase());
    }

    if (search && search.trim()) {
      conditions.push('(p.name LIKE ? OR p.description LIKE ? OR p.origin LIKE ?)');
      const pattern = `%${search.trim()}%`;
      params.push(pattern, pattern, pattern);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY p.id ASC';

    const people = db.prepare(query).all(...params);
    return res.json({ success: true, count: people.length, people });
  } catch (err) {
    console.error('Error fetching people:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve items.' });
  }
});

// GET /api/people/:id
router.get('/:id', (req, res) => {
  try {
    const person = db.prepare(`
      SELECT p.*, c.name as category_name
      FROM people p
      JOIN categories c ON p.category_slug = c.slug
      WHERE p.id = ?
    `).get(req.params.id);

    if (!person) {
      return res.status(404).json({ success: false, message: 'Person/item not found.' });
    }

    return res.json({ success: true, person });
  } catch (err) {
    console.error('Error fetching person:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve details.' });
  }
});

// POST /api/people (create new profile/tool)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { category_slug, name, origin, description, image_url, official_url } = req.body;

    if (!category_slug || !name || !description || !official_url) {
      return res.status(400).json({
        success: false,
        message: 'category_slug, name, description, and official_url are required fields.'
      });
    }

    const catExists = db.prepare('SELECT id FROM categories WHERE slug = ?').get(category_slug);
    if (!catExists) {
      return res.status(400).json({ success: false, message: 'Invalid category slug.' });
    }

    const result = db.prepare(`
      INSERT INTO people (category_slug, name, origin, description, image_url, official_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(category_slug, name.trim(), origin ? origin.trim() : '', description.trim(), image_url || '', official_url.trim());

    const newPerson = db.prepare('SELECT * FROM people WHERE id = ?').get(Number(result.lastInsertRowid));
    return res.status(201).json({ success: true, message: 'Profile created successfully!', person: newPerson });
  } catch (err) {
    console.error('Error creating person:', err);
    return res.status(500).json({ success: false, message: 'Failed to create profile.' });
  }
});

module.exports = router;
