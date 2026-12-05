require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

// Allowed frontend URLs (comma separated). Trailing slashes are removed automatically.
const origin = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((u) => u.trim().replace(/\/$/, ''))
  : '*';

const app = express();
app.use(cors({ origin }));
app.use(express.json());

// Health check routes (open these in the browser to test the deploy)
app.get('/', (req, res) => res.send('HelpLink API is running'));
app.get('/api/health', (req, res) => res.json({ ok: true }));

// API routes
// NOTE: the name after ./routes/ must match the real file name EXACTLY (Linux is case-sensitive)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/help', require('./routes/help'));
app.use('/api/feedback', require('./routes/feedback'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin } });

// Only logged-in people can connect
io.use((socket, next) => {
  try {
    jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new Error('unauthorized'));
  }
});
app.set('io', io);

const PORT = process.env.PORT || 5000;

// Start listening FIRST so Render always detects the open port
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

// Then connect to MongoDB and log the real error if it fails
if (!process.env.MONGO_URI) {
  console.error('Mongo error: MONGO_URI environment variable is missing');
} else {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error('Mongo error:', err.message));
}