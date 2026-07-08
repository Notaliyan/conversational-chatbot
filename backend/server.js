/*
 * GymMate backend entry point.
 * Sets up an Express web server, attaches Socket.IO for real-time chat,
 * and serves the built React frontend. All bot logic is delegated to
 * socketHandler.js so this file only deals with wiring/boot.
 */

require('dotenv').config();                 // load values from .env (e.g. BOT_MODE, PORT)

const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const registerSocketHandlers = require('./src/socketHandler');

// --- Create the HTTP server and bind Socket.IO to it ---
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }                     // allow the dev frontend (different port) to connect
});

// --- Serve the production React build (frontend/build copied here on deploy) ---
// During local dev the React app runs on its own Vite port, so this is only
// used in production / on Azure.
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

// Single-page-app fallback: any non-file, non-socket route returns index.html
// so the React app loads. Socket.IO handles its own /socket.io/ path separately,
// so this does not interfere with the WebSocket connection.
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// --- Register all chat-related socket events ---
registerSocketHandlers(io);

// --- Start listening ---
// Azure App Service injects the port via process.env.PORT; locally we use 5000.
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  const mode = process.env.BOT_MODE || 'keyword';
  console.log(`GymMate backend running on port ${PORT} (BOT_MODE=${mode})`);
});
