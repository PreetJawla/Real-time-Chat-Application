const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Support multiple CORS origins (comma-separated in .env)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map(url => url.trim());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// In-memory storage for rooms and users (stateless - no database)
const rooms = new Map();

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'Chat server is running' });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join a room
  socket.on('join-room', ({ username, roomCode }) => {
    socket.join(roomCode);
    
    // Store user info on socket
    socket.username = username;
    socket.roomCode = roomCode;

    // Add user to room
    if (!rooms.has(roomCode)) {
      rooms.set(roomCode, new Map());
    }
    rooms.get(roomCode).set(socket.id, { id: socket.id, username });

    // Get all users in room
    const users = Array.from(rooms.get(roomCode).values());

    // Notify room about new user
    socket.to(roomCode).emit('user-joined', {
      user: { id: socket.id, username },
      users
    });

    // Send current users to the joining user
    socket.emit('room-joined', {
      roomCode,
      users
    });

    // Broadcast system message
    socket.to(roomCode).emit('receive-message', {
      id: Date.now(),
      type: 'system',
      content: `${username} has joined the room`,
      timestamp: new Date().toISOString()
    });

    console.log(`${username} joined room: ${roomCode}`);
  });

  // Handle sending messages
  socket.on('send-message', ({ content }) => {
    const { username, roomCode } = socket;
    
    if (!roomCode) return;

    const message = {
      id: Date.now() + Math.random(),
      type: 'user',
      content,
      username,
      userId: socket.id,
      timestamp: new Date().toISOString()
    };

    // Broadcast message to all users in room (including sender)
    io.to(roomCode).emit('receive-message', message);
  });

  // Handle leaving room
  socket.on('leave-room', () => {
    handleUserLeave(socket);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    handleUserLeave(socket);
    console.log(`User disconnected: ${socket.id}`);
  });
});

function handleUserLeave(socket) {
  const { username, roomCode } = socket;
  
  if (!roomCode || !rooms.has(roomCode)) return;

  // Remove user from room
  rooms.get(roomCode).delete(socket.id);

  // Get remaining users
  const users = Array.from(rooms.get(roomCode).values());

  // If room is empty, delete it
  if (users.length === 0) {
    rooms.delete(roomCode);
  } else {
    // Notify remaining users
    socket.to(roomCode).emit('user-left', {
      userId: socket.id,
      users
    });

    // Broadcast system message
    socket.to(roomCode).emit('receive-message', {
      id: Date.now(),
      type: 'system',
      content: `${username} has left the room`,
      timestamp: new Date().toISOString()
    });
  }

  socket.leave(roomCode);
}

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
