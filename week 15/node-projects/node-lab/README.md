# Node.js Server Lab

## Run locally

1. Install Node.js.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Run `npm start`.
5. Open `http://localhost:3000`, `/time`, and `/data`.

The server uses the built-in `http` module, reads the port with dotenv, and reads `data.json` asynchronously with `fs/promises`.

GitHub Pages cannot execute Node.js server code. This folder contains the actual project source.
