require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const origin = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*';

const app = express();
app.use(cors({ origin }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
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

mongoose.connect(process.env.MONGO_URI)
  .then(() => server.listen(process.env.PORT || 5000, () =>
    console.log(`Server running on port ${process.env.PORT || 5000}`)))
  .catch((err) => console.error(err));
