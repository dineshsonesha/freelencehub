const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env'), override: true });
if (!process.env.MONGODB_URI) {
  require('dotenv').config();
}
const express    = require('express');
const cors       = require('cors');
const http       = require('http');
const { Server } = require('socket.io');
const connectDB  = require('./src/config/database');
const errorHandler = require('./src/middleware/errorHandler');
const jwt        = require('jsonwebtoken');

// Import routes
const userRoutes       = require('./src/routes/userRoutes');
const taskRoutes       = require('./src/routes/taskRoutes');
const proposalRoutes   = require('./src/routes/proposalRoutes');
const walletRoutes     = require('./src/routes/walletRoutes');
const messageRoutes    = require('./src/routes/messageRoutes');
const disputeRoutes    = require('./src/routes/disputeRoutes');
const monitoringRoutes = require('./src/routes/monitoringRoutes');
const projectRoutes    = require('./src/routes/projectRoutes');
const adminRoutes      = require('./src/routes/adminRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');

// Initialize Express app
const app    = express();
const server = http.createServer(app);

// ── Socket.io setup ────────────────────────────────────────────────────────
const socketOrigin = process.env.NODE_ENV === 'production'
  ? (process.env.CLIENT_URL || '').split(',').map(s => s.trim())
  : /^http:\/\/localhost(:\d+)?$/;

const io = new Server(server, {
  cors: {
    origin: socketOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Attach io to app so routes/controllers can emit events
app.set('io', io);

// Socket.io auth middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    socket.role   = decoded.role;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`[Socket] User connected: ${socket.userId}`);

  socket.join(`user:${socket.userId}`);
  socket.join(`role:${socket.role}`);
  socket.emit('socket_ready', { userId: socket.userId, role: socket.role });

  // Join a task-specific room for targeted messaging
  socket.on('join_task_room', (taskId) => {
    socket.join(`task:${taskId}`);
    console.log(`[Socket] User ${socket.userId} joined room task:${taskId}`);
  });

  // Leave a task room
  socket.on('leave_task_room', (taskId) => {
    socket.leave(`task:${taskId}`);
  });

  // Handle real-time message send
  socket.on('send_message', (data) => {
    const { taskId, content, receiverId } = data;
    if (!taskId || !content) return;
    // Emit to the task room (all participants see it instantly)
    io.to(`task:${taskId}`).emit('new_message', {
      senderId:  socket.userId,
      receiverId,
      taskId,
      content,
      createdAt: new Date().toISOString(),
    });
  });

  // Typing indicators
  socket.on('typing_start', ({ taskId }) => {
    socket.to(`task:${taskId}`).emit('user_typing', { userId: socket.userId });
  });
  socket.on('typing_stop', ({ taskId }) => {
    socket.to(`task:${taskId}`).emit('user_stop_typing', { userId: socket.userId });
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] User disconnected: ${socket.userId}`);
  });
});

// ── Connect to database ────────────────────────────────────────────────────
connectDB();

// ── Express middleware ─────────────────────────────────────────────────────
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? (process.env.CLIENT_URL || '').split(',')
  : /^http:\/\/localhost(:\d+)?$/;

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, server-to-server)
    if (!origin) return callback(null, true);
    if (process.env.NODE_ENV !== 'production') {
      // In development accept any localhost port
      if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    } else {
      const list = (process.env.CLIENT_URL || '').split(',').map(s => s.trim());
      if (list.includes(origin)) return callback(null, true);
    }
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ── Health check ───────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'FreelanceHub API is running',
    version: '1.0.0',
    socket:  'enabled',
  });
});

// ── API routes ─────────────────────────────────────────────────────────────
app.use('/api/users',      userRoutes);
app.use('/api/auth',       userRoutes);
app.use('/api/tasks',      taskRoutes);
app.use('/api/proposals',  proposalRoutes);
app.use('/api/wallet',     walletRoutes);
app.use('/api/messages',   messageRoutes);
app.use('/api/disputes',   disputeRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/projects',  projectRoutes);
app.use('/api/admin',     adminRoutes);
app.use('/api/notifications', notificationRoutes);

// ── 404 handler ────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Error handler ──────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start server ───────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(`[Server] Port ${PORT} is already in use. Stop the existing process or change PORT in backend/.env.`);
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, () => {
  console.log(`[Server] FreelanceHub API running on port ${PORT}`);
  console.log(`[Server] Socket.io enabled`);
});

module.exports = { app, io };
