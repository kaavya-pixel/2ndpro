const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'change_this_secret';

router.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing fields' });
  const hashed = bcrypt.hashSync(password, 10);
  try {
    if (db.getUserByUsername(username)) return res.status(400).json({ error: 'Username taken' });
    const user = db.createUser(username, hashed);
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET);
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    res.status(400).json({ error: 'Username taken' });
  }
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing fields' });
  const row = db.getUserByUsername(username);
  if (!row) return res.status(400).json({ error: 'Invalid credentials' });
  const valid = bcrypt.compareSync(password, row.password);
  if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
  const user = { id: row.id, username: row.username };
  const token = jwt.sign(user, SECRET);
  res.json({ token, user });
});

module.exports = router;
