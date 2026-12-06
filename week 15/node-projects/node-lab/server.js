require('dotenv').config();
const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method Not Allowed');
  }

  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Welcome');
  }

  if (req.url === '/time') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ time: new Date().toISOString() }));
  }

  if (req.url === '/data') {
    try {
      const text = await fs.readFile(DATA_FILE, 'utf8');
      JSON.parse(text); // Validate that data.json contains valid JSON.
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(text);
    } catch (error) {
      console.error('Could not read data.json:', error.message);
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Could not read data.json');
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
