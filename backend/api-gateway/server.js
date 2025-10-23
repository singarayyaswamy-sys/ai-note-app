import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { Server } from 'socket.io';
import http from 'http';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import logger from './utils/logger.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000' }
});

const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  logger.error('JWT_SECRET is not defined in environment variables');
  process.exit(1);
}

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP'
});
app.use('/api/', limiter);

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    logger.warn(`Unauthorized access attempt to ${req.path}`);
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    logger.info(`User ${decoded.id} authenticated for ${req.path}`);
    next();
  } catch (error) {
    logger.error(`Token verification failed: ${error.message}`);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const SERVICES = {
  auth: process.env.USER_SERVICE_URL || 'http://localhost:8081',
  meetings: process.env.USER_SERVICE_URL || 'http://localhost:8081',
  transcriptions: process.env.TRANSCRIPTION_SERVICE_URL || 'http://localhost:8082',
  summaries: process.env.AI_SERVICE_URL || 'http://localhost:8083',
  actionItems: process.env.USER_SERVICE_URL || 'http://localhost:8081',
  integrations: process.env.USER_SERVICE_URL || 'http://localhost:8081',
  users: process.env.USER_SERVICE_URL || 'http://localhost:8081',
};

const proxyErrorHandler = (err, req, res) => {
  logger.error(`Proxy error for ${req.path}: ${err.message}`);
  res.status(502).json({ error: 'Service temporarily unavailable' });
};

app.use('/api/auth', createProxyMiddleware({
  target: SERVICES.auth,
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '/api/auth' },
  onError: proxyErrorHandler
}));

app.use('/api/meetings', authMiddleware, createProxyMiddleware({
  target: SERVICES.meetings,
  changeOrigin: true,
  pathRewrite: { '^/api/meetings': '/api/meetings' },
  onError: proxyErrorHandler
}));

app.use('/api/transcriptions', authMiddleware, createProxyMiddleware({
  target: SERVICES.transcriptions,
  changeOrigin: true,
  pathRewrite: { '^/api/transcriptions': '/api/transcriptions' },
  onError: proxyErrorHandler
}));

app.use('/api/summaries', authMiddleware, createProxyMiddleware({
  target: SERVICES.summaries,
  changeOrigin: true,
  pathRewrite: { '^/api/summaries': '/api/summaries' },
  onError: proxyErrorHandler
}));

app.use('/api/action-items', authMiddleware, createProxyMiddleware({
  target: SERVICES.actionItems,
  changeOrigin: true,
  pathRewrite: { '^/api/action-items': '/api/action-items' },
  onError: proxyErrorHandler
}));

app.use('/api/integrations', authMiddleware, createProxyMiddleware({
  target: SERVICES.integrations,
  changeOrigin: true,
  pathRewrite: { '^/api/integrations': '/api/integrations' },
  onError: proxyErrorHandler
}));

app.use('/api/users', authMiddleware, createProxyMiddleware({
  target: SERVICES.users,
  changeOrigin: true,
  pathRewrite: { '^/api/users': '/api/users' },
  onError: proxyErrorHandler
}));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    logger.warn('WebSocket connection attempt without token');
    return next(new Error('Authentication error'));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.user = decoded;
    logger.info(`WebSocket authenticated for user ${decoded.id}`);
    next();
  } catch (error) {
    logger.error(`WebSocket authentication failed: ${error.message}`);
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.user.id}`);

  socket.on('join-meeting', ({ meetingId }) => {
    socket.join(`meeting-${meetingId}`);
    logger.info(`User ${socket.user.id} joined meeting ${meetingId}`);
  });

  socket.on('leave-meeting', ({ meetingId }) => {
    socket.leave(`meeting-${meetingId}`);
    logger.info(`User ${socket.user.id} left meeting ${meetingId}`);
  });

  socket.on('transcript', (data) => {
    io.to(`meeting-${data.meetingId}`).emit('transcript-update', data);
  });

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.user.id}`);
  });
});

app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

server.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
}).on('error', (err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});
