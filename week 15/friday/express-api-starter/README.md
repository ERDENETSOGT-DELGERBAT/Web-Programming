# Week 15 Friday — Express REST API

A real Express 5 REST API for practicing routing, CRUD operations, request data, middleware, CORS, and HTTP status codes.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm start
```

The server uses port `3000` by default. Copy `.env.example` to `.env` and set `FRONTEND_ORIGIN` to the origin serving the Friday practice pages. For local testing, `http://127.0.0.1:5500` is a common local static-server origin. Set `PORT` only when you need a different port.

## Endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/health` | Check that the server is running |
| GET | `/api/users` | Get users |
| GET | `/api/users?q=ali&page=1&limit=10` | Search and paginate users |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Create a user; requires `name` and `email` |
| PUT | `/api/users/:id` | Replace a user; requires `name` and `email` |
| PATCH | `/api/users/:id` | Update only the provided `name` and/or `email` |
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

## Deploy on Render

Create a **new Web Service** connected to the `Web-Programming` GitHub repository. Set:

- Root Directory: `week 15/friday/express-api-starter`
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

Add an environment variable named `FRONTEND_ORIGIN` with this value:

```text
https://erdenetsogt-delgerbat.github.io
```

Render supplies the `PORT` variable automatically. After deployment, open `/health` on the new Render service and copy its base URL into the API URL field on `friday/mini-rest-api.html`.

## Notes

- Data is stored in memory. It resets to the two sample users whenever the server restarts or the service redeploys.
- `express.json()` is registered before the routes so JSON request bodies are available as `req.body`.
- CORS allows the configured frontend origin. For a different frontend domain, change `FRONTEND_ORIGIN` in the Render environment settings.
- The API 404 handler is after the routes. The error-handling middleware is last.
- Never commit a real `.env` file or secrets.
