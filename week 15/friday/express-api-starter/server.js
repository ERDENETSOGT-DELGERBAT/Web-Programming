require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const configuredOrigins = (process.env.FRONTEND_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header include curl and server-to-server calls.
    if (!origin || configuredOrigins.includes('*') || configuredOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('This origin is not allowed by the API CORS policy.'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parse JSON before any route that reads req.body.
app.use(express.json({ limit: '100kb' }));

// Simple request logger middleware.
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
  });
  next();
});

// In-memory practice data. It resets whenever the server restarts.
let users = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
];
let nextId = 3;

app.get('/', (req, res) => {
  res.json({
    name: 'Week 15 Friday Express REST API',
    status: 'running',
    health: '/health',
    users: '/api/users',
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'week15-friday-express-api' });
});

// GET all users. Supplying q, page, or limit enables the paginated response.
app.get('/api/users', (req, res) => {
  const hasQueryOptions = ['q', 'page', 'limit'].some((key) => Object.hasOwn(req.query, key));
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'page must be a positive integer and limit must be between 1 and 100' });
  }

  let result = users;
  if (q) {
    result = result.filter((user) =>
      user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q)
    );
  }

  if (!hasQueryOptions) {
    return res.status(200).json(result);
  }

  const start = (page - 1) * limit;
  return res.status(200).json({
    data: result.slice(start, start + limit),
    page,
    limit,
    total: result.length,
  });
});

app.get('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const user = users.find((item) => item.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.status(200).json(user);
});

app.post('/api/users', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';

  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  const newUser = { id: nextId++, name, email };
  users.push(newUser);
  return res.status(201).json(newUser);
});

// PUT replaces the resource, so both required fields must be provided.
app.put('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const index = users.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  if (!name || !email) {
    return res.status(400).json({ error: 'PUT requires both name and email' });
  }

  users[index] = { id, name, email };
  return res.status(200).json(users[index]);
});

// PATCH only changes the fields supplied in the request body.
app.patch('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const user = users.find((item) => item.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const keys = Object.keys(req.body || {});
  if (keys.length === 0 || keys.some((key) => !['name', 'email'].includes(key))) {
    return res.status(400).json({ error: 'PATCH must include name and/or email only' });
  }

  for (const key of keys) {
    if (typeof req.body[key] !== 'string' || !req.body[key].trim()) {
      return res.status(400).json({ error: `${key} must be a non-empty string` });
    }
    user[key] = req.body[key].trim();
  }

  return res.status(200).json(user);
});

app.delete('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const originalLength = users.length;
  users = users.filter((item) => item.id !== id);
  if (users.length === originalLength) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.status(204).send();
});

// API 404 handler: it runs after all valid API routes.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error-handling middleware has four parameters and must be last.
app.use((err, req, res, next) => {
  console.error(err.message);
  if (res.headersSent) return next(err);

  const status = Number.isInteger(err.status) ? err.status : 500;
  const safeStatus = status >= 400 && status < 600 ? status : 500;
  return res.status(safeStatus).json({
    error: safeStatus === 500 ? 'Internal Server Error' : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Express API listening on port ${PORT}`);
});
