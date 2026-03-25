if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./src/config/database');
const errorHandler = require('./src/middleware/errorHandler');
const jwt = require('jsonwebtoken');

const userRoutes = require('./src/routes/userRoutes');
const taskRoutes = require('./src/routes/taskRoutes');
const proposalRoutes = require('./src/routes/proposalRoutes');
const walletRoutes = require('./src/routes/walletRoutes');
const messageRoutes = require('./src/routes/messageRoutes');
const disputeRoutes = require('./src/routes/disputeRoutes');
const monitoringRoutes = require('./src/routes/monitoringRoutes');
const projectRoutes = require('./src/routes/projectRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const chatbotRoutes = require('./src/routes/chatbotRoutes');

require('./src/cron/autoSubmitTask');

const app = express();
const server = http.createServer(app);

const socketOrigin = process.env.NODE_ENV === 'production'
  ? (process.env.CLIENT_URL || '').split(',').map(s => s.trim().replace(/\/$/, ''))
  : [/^http:\/\/localhost(:\d+)?$/];


const io = new Server(server, {
  cors: {
    origin: socketOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.set('io', io);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    socket.role = decoded.role;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {

  socket.join(`user:${socket.userId}`);
  socket.join(`role:${socket.role}`);
  socket.emit('socket_ready', { userId: socket.userId, role: socket.role });

  socket.on('join_task_room', (taskId) => {
    socket.join(`task:${taskId}`);
  });

  socket.on('leave_task_room', (taskId) => {
    socket.leave(`task:${taskId}`);
  });

  socket.on('send_message', (data) => {
    const { taskId, content, receiverId } = data;
    if (!taskId || !content) return;
    io.to(`task:${taskId}`).emit('new_message', {
      senderId: socket.userId,
      receiverId,
      taskId,
      content,
      createdAt: new Date().toISOString(),
    });
  });

  socket.on('typing_start', ({ taskId }) => {
    socket.to(`task:${taskId}`).emit('user_typing', { userId: socket.userId });
  });
  socket.on('typing_stop', ({ taskId }) => {
    socket.to(`task:${taskId}`).emit('user_stop_typing', { userId: socket.userId });
  });

  socket.on('disconnect', () => {
  });
});

connectDB().then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error:', err);
});

const allowedOrigins = process.env.NODE_ENV === 'production'
  ? (process.env.CLIENT_URL || '').split(',').map(s => s.trim().replace(/\/$/, ''))
  : [/^http:\/\/localhost(:\d+)?$/];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    
    if (process.env.NODE_ENV !== 'production') {
      if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
      return callback(null, true); // More lenient in dev
    } else {
      const cleanOrigin = origin.replace(/\/$/, '');
      const list = (process.env.CLIENT_URL || '').split(',').map(s => s.trim().replace(/\/$/, ''));
      if (list.includes(cleanOrigin) || list.includes('*')) return callback(null, true);
    }
    console.warn(`CORS blocked: origin ${origin} NOT in [${process.env.CLIENT_URL}]`);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '200mb' }));
app.use(express.urlencoded({ extended: true, limit: '200mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'FreelanceHub API is running',
    version: '1.0.0',
    socket: 'enabled',
  });
});

app.use('/api/users', userRoutes);
app.use('/api/auth', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(`[Server] Port ${PORT} is already in use. Stop the existing process or change PORT in backend/.env.`);
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, () => {
});

module.exports = { app, io };
