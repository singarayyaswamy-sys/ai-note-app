import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.ALLOWED_ORIGINS?.split(',') || '*' }
});

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const PORT = process.env.PORT || 8084;

const meetings = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.userId = decoded.id;
    socket.userName = decoded.name;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userId}`);

  socket.on('join-meeting', ({ meetingId }) => {
    socket.join(`meeting:${meetingId}`);
    
    if (!meetings.has(meetingId)) {
      meetings.set(meetingId, new Set());
    }
    meetings.get(meetingId).add(socket.userId);
    
    io.to(`meeting:${meetingId}`).emit('user-joined', {
      userId: socket.userId,
      userName: socket.userName,
      participants: Array.from(meetings.get(meetingId))
    });
  });

  socket.on('leave-meeting', ({ meetingId }) => {
    socket.leave(`meeting:${meetingId}`);
    
    if (meetings.has(meetingId)) {
      meetings.get(meetingId).delete(socket.userId);
      if (meetings.get(meetingId).size === 0) {
        meetings.delete(meetingId);
      }
    }
    
    io.to(`meeting:${meetingId}`).emit('user-left', {
      userId: socket.userId,
      participants: meetings.has(meetingId) ? Array.from(meetings.get(meetingId)) : []
    });
  });

  socket.on('transcript-update', ({ meetingId, transcript }) => {
    io.to(`meeting:${meetingId}`).emit('transcript-update', {
      userId: socket.userId,
      transcript,
      timestamp: Date.now()
    });
  });

  socket.on('cursor-position', ({ meetingId, position }) => {
    socket.to(`meeting:${meetingId}`).emit('cursor-position', {
      userId: socket.userId,
      userName: socket.userName,
      position
    });
  });

  socket.on('typing', ({ meetingId, isTyping }) => {
    socket.to(`meeting:${meetingId}`).emit('typing', {
      userId: socket.userId,
      userName: socket.userName,
      isTyping
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userId}`);
    meetings.forEach((participants, meetingId) => {
      if (participants.has(socket.userId)) {
        participants.delete(socket.userId);
        io.to(`meeting:${meetingId}`).emit('user-left', {
          userId: socket.userId,
          participants: Array.from(participants)
        });
      }
    });
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', connections: io.engine.clientsCount });
});

server.listen(PORT, () => {
  console.log(`Collaboration service running on port ${PORT}`);
});
