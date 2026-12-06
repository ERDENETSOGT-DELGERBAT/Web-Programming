try { require('dotenv').config(); } catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
}
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

function send(res, status, contentType, body) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return send(res, 204, 'text/plain; charset=utf-8', '');
  }

  let pathname;
  try {
    pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
  } catch {
    return send(res, 400, 'text/plain; charset=utf-8', 'Bad Request');
  }

  if (req.method !== 'GET') {
    return send(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed');
  }

  if (pathname === '/health') {
    return send(res, 200, 'application/json; charset=utf-8', JSON.stringify({ status: 'ok', service: 'week15-node-lab' }));
  }

  if (pathname === '/') {
    return send(res, 200, 'text/plain; charset=utf-8', 'Welcome');
  }

  if (pathname === '/time') {
    return send(res, 200, 'application/json; charset=utf-8', JSON.stringify({ time: new Date().toISOString() }));
  }

  if (pathname === '/data') {
    try {
      const text = await fs.readFile(DATA_FILE, 'utf8');
      JSON.parse(text);
      return send(res, 200, 'application/json; charset=utf-8', text);
    } catch (error) {
      console.error('Could not read data.json:', error.message);
      return send(res, 500, 'application/json; charset=utf-8', JSON.stringify({ error: 'Could not read data.json' }));
    }
  }

  return send(res, 404, 'text/plain; charset=utf-8', 'Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Node.js server listening on port ${PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} received. Closing server...`);
  server.close(() => process.exit(0));
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
