const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api
router.get('/', (req, res) => {
  res.json({
    name: 'Profilix API',
    version: '1.0.0',
    description: 'REST API for Profilix - Global Icons, Tools, and Personalities Directory',
    status: 'online',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        avatar: 'PUT /api/auth/avatar'
      },
      people: {
        all: 'GET /api/people?category=&search=',
        categories: 'GET /api/people/categories',
        detail: 'GET /api/people/:id',
        create: 'POST /api/people (auth required)'
      },
      bookmarks: {
        list: 'GET /api/bookmarks (auth required)',
        create: 'POST /api/bookmarks (auth required)',
        remove: 'DELETE /api/bookmarks/:id (auth required)'
      },
      system: {
        health: 'GET /api/health',
        stats: 'GET /api/stats'
      }
    }
  });
});

// GET /api/health
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// GET /api/stats
router.get('/stats', (req, res) => {
  try {
    const userCount = db.prepare('SELECT count(*) as c FROM users').get().c;
    const catCount = db.prepare('SELECT count(*) as c FROM categories').get().c;
    const peopleCount = db.prepare('SELECT count(*) as c FROM people').get().c;
    const bookmarkCount = db.prepare('SELECT count(*) as c FROM bookmarks').get().c;

    res.json({
      success: true,
      stats: {
        users: userCount,
        categories: catCount,
        personalities: peopleCount,
        bookmarks: bookmarkCount
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not fetch stats.' });
  }
});

module.exports = router;
