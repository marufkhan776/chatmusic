const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);

// Configure CORS for Socket.IO
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "https://yourusername.github.io",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "https://yourusername.github.io",
  credentials: true
}));
app.use(express.json());

// In-memory storage for rooms and users
const rooms = new Map();
const users = new Map();

// Room class to manage room state
class Room {
  constructor(id) {
    this.id = id;
    this.users = new Set();
    this.maxUsers = 4;
    this.mediaState = {
      url: '',
      type: 'video', // 'video' or 'audio'
      isPlaying: false,
      currentTime: 0,
      lastUpdate: Date.now()
    };
    this.chat = [];
  }

  addUser(userId, username, socketId) {
    if (this.users.size >= this.maxUsers) {
      return false;
    }
    
    const user = {
      id: userId,
      username: username,
      socketId: socketId,
      color: this.generateUserColor()
    };
    
    this.users.add(user);
    users.set(socketId, { ...user, roomId: this.id });
    return user;
  }

  removeUser(socketId) {
    const user = Array.from(this.users).find(u => u.socketId === socketId);
    if (user) {
      this.users.delete(user);
      users.delete(socketId);
      return user;
    }
    return null;
  }

  generateUserColor() {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
      '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
    ];
    const usedColors = Array.from(this.users).map(u => u.color);
    const availableColors = colors.filter(c => !usedColors.includes(c));
    return availableColors.length > 0 ? 
           availableColors[Math.floor(Math.random() * availableColors.length)] : 
           colors[Math.floor(Math.random() * colors.length)];
  }

  updateMediaState(newState) {
    this.mediaState = { ...this.mediaState, ...newState, lastUpdate: Date.now() };
  }

  getUsersList() {
    return Array.from(this.users).map(u => ({
      id: u.id,
      username: u.username,
      color: u.color
    }));
  }
}

// Generate unique room ID
function generateRoomId() {
  let roomId;
  do {
    roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
  } while (rooms.has(roomId));
  return roomId;
}

// API Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'SyncWatch Server is running!',
    version: '1.0.0',
    endpoints: {
      'POST /create-room': 'Create a new room',
      'GET /room/:id': 'Get room info'
    }
  });
});

// Create new room
app.post('/create-room', (req, res) => {
  const roomId = generateRoomId();
  const room = new Room(roomId);
  rooms.set(roomId, room);
  
  res.json({ 
    success: true, 
    roomId: roomId,
    message: 'Room created successfully'
  });
});

// Get room info
app.get('/room/:id', (req, res) => {
  const roomId = req.params.id.toUpperCase();
  const room = rooms.get(roomId);
  
  if (!room) {
    return res.status(404).json({ 
      success: false, 
      message: 'Room not found' 
    });
  }
  
  res.json({
    success: true,
    room: {
      id: room.id,
      userCount: room.users.size,
      maxUsers: room.maxUsers,
      hasMedia: !!room.mediaState.url
    }
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join room
  socket.on('join-room', (data) => {
    const { roomId, username } = data;
    const room = rooms.get(roomId.toUpperCase());
    
    if (!room) {
      socket.emit('join-error', { message: 'Room not found' });
      return;
    }
    
    if (room.users.size >= room.maxUsers) {
      socket.emit('join-error', { message: 'Room is full (max 4 users)' });
      return;
    }
    
    const userId = uuidv4();
    const user = room.addUser(userId, username, socket.id);
    
    if (!user) {
      socket.emit('join-error', { message: 'Failed to join room' });
      return;
    }
    
    // Join socket room
    socket.join(roomId.toUpperCase());
    
    // Send success response to joining user
    socket.emit('join-success', {
      user: user,
      room: {
        id: room.id,
        users: room.getUsersList(),
        mediaState: room.mediaState,
        chat: room.chat.slice(-50) // Send last 50 messages
      }
    });
    
    // Notify other users in the room
    socket.to(roomId.toUpperCase()).emit('user-joined', {
      user: {
        id: user.id,
        username: user.username,
        color: user.color
      },
      users: room.getUsersList()
    });
    
    console.log(`User ${username} joined room ${roomId}`);
  });

  // Handle chat messages
  socket.on('chat-message', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    const room = rooms.get(user.roomId);
    if (!room) return;
    
    const message = {
      id: uuidv4(),
      userId: user.id,
      username: user.username,
      color: user.color,
      text: data.text,
      timestamp: new Date().toISOString()
    };
    
    room.chat.push(message);
    
    // Keep only last 100 messages
    if (room.chat.length > 100) {
      room.chat = room.chat.slice(-100);
    }
    
    // Broadcast message to all users in the room
    io.to(user.roomId).emit('chat-message', message);
  });

  // Handle media state changes
  socket.on('media-state-change', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    const room = rooms.get(user.roomId);
    if (!room) return;
    
    room.updateMediaState(data);
    
    // Broadcast to other users in the room (not the sender)
    socket.to(user.roomId).emit('media-state-change', {
      ...data,
      fromUser: user.username
    });
    
    console.log(`Media state changed in room ${user.roomId}:`, data);
  });

  // Handle media URL change
  socket.on('media-url-change', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    const room = rooms.get(user.roomId);
    if (!room) return;
    
    room.updateMediaState({
      url: data.url,
      type: data.type,
      isPlaying: false,
      currentTime: 0
    });
    
    // Broadcast to all users in the room
    io.to(user.roomId).emit('media-url-change', {
      url: data.url,
      type: data.type,
      fromUser: user.username
    });
    
    console.log(`Media URL changed in room ${user.roomId}:`, data);
  });

  // Handle sync request
  socket.on('request-sync', () => {
    const user = users.get(socket.id);
    if (!user) return;
    
    const room = rooms.get(user.roomId);
    if (!room) return;
    
    socket.emit('sync-response', room.mediaState);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      const room = rooms.get(user.roomId);
      if (room) {
        const removedUser = room.removeUser(socket.id);
        if (removedUser) {
          // Notify other users
          socket.to(user.roomId).emit('user-left', {
            user: {
              id: removedUser.id,
              username: removedUser.username,
              color: removedUser.color
            },
            users: room.getUsersList()
          });
          
          // Remove empty rooms
          if (room.users.size === 0) {
            rooms.delete(user.roomId);
            console.log(`Room ${user.roomId} deleted (empty)`);
          }
        }
      }
    }
    
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Socket.IO server ready for connections`);
  console.log(`🌍 Client URL: ${process.env.CLIENT_URL || "Not set"}`);
});