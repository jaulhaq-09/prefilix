const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const authenticateToken = require('../middleware/auth.middleware');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'profilix_super_secret_jwt_key_2026_secure';

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullname, email, password, avatar } = req.body;

    if (!fullname || !fullname.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your full name.' });
    }

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (!password || password.length < 5) {
      return res.status(400).json({ success: false, message: 'Password must be at least 5 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userAvatar = avatar || 'https://emojiapi.dev/api/v1/1f464/64.png';

    const result = db.prepare(`
      INSERT INTO users (fullname, email, password_hash, avatar)
      VALUES (?, ?, ?, ?)
    `).run(fullname.trim(), cleanEmail, passwordHash, userAvatar);

    const userId = Number(result.lastInsertRowid);
    const token = jwt.sign({ id: userId, email: cleanEmail, fullname: fullname.trim() }, JWT_SECRET, {
      expiresIn: '7d'
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: userId,
        fullname: fullname.trim(),
        email: cleanEmail,
        avatar: userAvatar
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, fullname: user.fullname },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  return res.json({
    success: true,
    user: req.user
  });
});

// PUT /api/auth/avatar
router.put('/avatar', authenticateToken, (req, res) => {
  const { avatar } = req.body;
  if (!avatar) {
    return res.status(400).json({ success: false, message: 'Avatar is required.' });
  }

  db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatar, req.user.id);
  return res.json({ success: true, message: 'Avatar updated successfully', avatar });
});

module.exports = router;
