require('dotenv').config();                 

const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const registerSocketHandlers = require('./src/socketHandler');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }                    
});

const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

registerSocketHandlers(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  const mode = process.env.BOT_MODE || 'keyword';
  console.log(`GymMate backend running on port ${PORT} (BOT_MODE=${mode})`);
});
