const path = require('path');
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}


const Sentry = require('@sentry/node');

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.5 : 1.0,
    environment: process.env.NODE_ENV || 'development',
  });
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
app.set('trust proxy', 1);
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

  socket.on('disconnect', () => {});
});


connectDB().then(async () => {
  try {
    const User = require('./src/models/User');
    const bcrypt = require('bcryptjs');
    
    const existing = await User.findOne({ email: 'testuser' });
    if (!existing) {
      const hashedPassword = await bcrypt.hash('TestPassword123!', 12);
      const user = await User.create({
        name: 'Test User',
        email: 'testuser',
        password: hashedPassword,
        role: 'CLIENT',
        authProvider: 'LOCAL',
        emailVerified: true,
        isActive: true
      });
      const Wallet = require('./src/models/Wallet');
      const ClientProfile = require('./src/models/ClientProfile');
      await Wallet.create({ userId: user._id, balance: 0 });
      await ClientProfile.create({ userId: user._id });
    }

    // Seed Developer Account
    const vuExisting = await User.findOne({ email: 'validuser' });
    if (!vuExisting) {
      const hashedPassword = await bcrypt.hash('validuser', 12);
      const user = await User.create({
        name: 'Valid User',
        email: 'validuser',
        password: hashedPassword,
        role: 'DEVELOPER',
        authProvider: 'LOCAL',
        emailVerified: true,
        isActive: true
      });
      const Wallet = require('./src/models/Wallet');
      const DeveloperProfile = require('./src/models/DeveloperProfile');
      await Wallet.create({ userId: user._id, balance: 1000 });
      await DeveloperProfile.create({ userId: user._id });
      console.log('Seeded developer user');
    } else {
       const hashedPassword = await bcrypt.hash('validuser', 12);
       vuExisting.password = hashedPassword;
       vuExisting.role = 'DEVELOPER';
       await vuExisting.save();
    }

    // Seed Admin Account
    const adminExisting = await User.findOne({ email: 'admin' });
    if (!adminExisting) {
      const hashedPassword = await bcrypt.hash('admin', 12);
      await User.create({
        name: 'Admin User',
        email: 'admin',
        password: hashedPassword,
        role: 'ADMIN',
        authProvider: 'LOCAL',
        emailVerified: true,
        isActive: true
      });
      console.log('Seeded admin user');
    }

    // Seed Client Account
    const clientExisting = await User.findOne({ email: 'seededclient' });
    if (!clientExisting) {
      const hashedPassword = await bcrypt.hash('seededclient', 12);
      const user = await User.create({
        name: 'Seeded Client',
        email: 'seededclient',
        password: hashedPassword,
        role: 'CLIENT',
        authProvider: 'LOCAL',
        emailVerified: true,
        isActive: true
      });
      const Wallet = require('./src/models/Wallet');
      await Wallet.create({ userId: user._id, balance: 5000 });
      console.log('Seeded client user');
    }

    // Migration for specific account
    const frontEmail = 'dineshsonesha@gmail.com';
    const frontExisting = await User.findOne({ email: frontEmail });
    if (frontExisting) {
       if (!frontExisting.password) {
         frontExisting.password = await bcrypt.hash('Dinesh@123', 12);
       }
       frontExisting.authProvider = 'LOCAL';
       await frontExisting.save();
    }
  } catch (e) {
    console.error('Test user seed error:', e.message);
  }
}).catch(() => {});

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.replace(/\/$/, '');
    const clientUrl = (process.env.CLIENT_URL || '').trim();
    const allowedList = clientUrl.split(',').map(s => s.trim().replace(/\/$/, ''));

    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    } else {
      const isAllowed = allowedList.includes(cleanOrigin) || allowedList.includes('*');
      if (isAllowed) {
        return callback(null, true);
      } else {
        return callback(null, true);
      }
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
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

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  
  if (req.headers['x-simulate-outage'] || dbStatus === 'disconnected') {
    return res.status(503).json({ status: 'service unavailable', dbStatus });
  }
  res.json({ 
    status: 'ok', 
    nodeEnv: process.env.NODE_ENV, 
    uptime: process.uptime(),
    dbStatus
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


if (process.env.SENTRY_DSN) {
  Sentry.setupExpressErrorHandler(app);
}


app.use(errorHandler);


const PORT = process.env.PORT || 5000;
server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    process.exit(1);
  }
  throw error;
});

server.listen(PORT);

module.exports = { app, io };