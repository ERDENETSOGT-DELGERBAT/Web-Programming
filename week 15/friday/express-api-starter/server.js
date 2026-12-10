require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware runs in registration order.
app.use(cors());
app.use(express.json());

// Simple in-memory data store for this practice API.
let users = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' }
];
let nextId = 3;

// Logger middleware.
app.use((req, res, next) => {
  const started = Date.now();
  console.log(`${req.method} ${req.url}`);

  res.on('finish', () => {
    console.log(`-> ${res.statusCode} [${Date.now() - started}ms]`);
  });

  next();
});

// Health check.
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'express-api-starter' });
});

// GET all users. Optional query: ?q=alice&page=1&limit=10
app.get('/api/users', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

  const filtered = users.filter((user) => {
    return !q ||
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q);
  });

  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  res.json({
    data,
    page,
    limit,
    total: filtered.length
  });
});

// GET one user.
app.get('/api/users/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const user = users.find((item) => item.id === id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// POST create a user.
app.post('/api/users', (req, res) => {
  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({
      error: 'name and email are required'
    });
  }

  const newUser = {
    id: nextId++,
    name: String(name).trim(),
    email: String(email).trim()
  };

  if (!newUser.name || !newUser.email) {
    return res.status(400).json({
      error: 'name and email cannot be empty'
    });
  }

  users.push(newUser);
  res.status(201).json(newUser);
});

// PUT replaces the resource, so both fields are required.
app.put('/api/users/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const index = users.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { name, email } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({
      error: 'PUT requires both name and email because it replaces the user'
    });
  }

  users[index] = {
    id,
    name: String(name).trim(),
    email: String(email).trim()
  };

  res.json(users[index]);
});

// PATCH updates only the provided fields.
app.patch('/api/users/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const user = users.find((item) => item.id === id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { name, email } = req.body || {};

  if (name !== undefined) user.name = String(name).trim();
  if (email !== undefined) user.email = String(email).trim();

  res.json(user);
});

// DELETE returns 204 when the user is removed.
app.delete('/api/users/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const before = users.length;

  users = users.filter((item) => item.id !== id);

  if (users.length === before) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.status(204).send();
});

// 404 handler belongs after all valid routes.
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler belongs last.
app.use((err, req, res, next) => {
  console.error(err.stack || err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`Express API running at http://localhost:${PORT}`);
});
