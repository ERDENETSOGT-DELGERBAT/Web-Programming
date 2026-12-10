# Week 15 Friday — Express API Starter

A small Express REST API for practicing routing, CRUD operations, request data, middleware, CORS, and status codes.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm start
```

The server uses port `3000` by default. Set `PORT` in an environment variable to use a different port.

## Endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/health` | Check that the server is running |
| GET | `/api/users` | Get users; optional `q`, `page`, and `limit` query values |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Create a user; requires `name` and `email` |
| PUT | `/api/users/:id` | Replace a user; requires `name` and `email` |
| PATCH | `/api/users/:id` | Update only the provided user fields |
| DELETE | `/api/users/:id` | Delete a user; successful response is `204 No Content` |

## Example requests

Get all users:

```bash
curl http://localhost:3000/api/users
```

Create a user:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Jordan","email":"jordan@example.com"}'
```

Update part of a user:

```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Updated"}'
```

Delete a user:

```bash
curl -X DELETE http://localhost:3000/api/users/1
```

## Notes

- Data is stored in memory. It resets to the two sample users whenever the server restarts.
- `express.json()` is registered before the routes so JSON request bodies are available as `req.body`.
- CORS is enabled for practice. For a production capstone, restrict allowed origins to the deployed frontend.
- The 404 handler is after the API routes. The error-handling middleware is last.
- Never commit a real `.env` file or secrets. The `.env.example` file is safe to share.
