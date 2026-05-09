const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const { apiLimiter, authLimiter, aiLimiter } = require('./src/middleware/rateLimit');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

// CORS configuration
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

const io = new Server(server, {
  cors: corsOptions
});

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(apiLimiter);

// Health check endpoint (no rate limit)
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Routes with specific rate limits
app.use('/api/auth', authLimiter, require('./src/routes/auth'));
app.use('/api/groups', require('./src/routes/groups'));
app.use('/api/messages', require('./src/routes/messages'));
app.use('/api/quizzes', require('./src/routes/quizzes'));
app.use('/api/ai', aiLimiter, require('./src/routes/ai'));
app.use('/api/plans', require('./src/routes/planner'));
app.use('/api/whiteboards', require('./src/routes/whiteboards'));

// Socket.io for real-time chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-group', (groupId) => {
    socket.join(groupId);
    console.log(`Socket ${socket.id} joined group ${groupId}`);
  });
  
  socket.on('leave-group', (groupId) => {
    socket.leave(groupId);
    console.log(`Socket ${socket.id} left group ${groupId}`);
  });
  
  socket.on('send-message', (data) => {
    io.to(data.groupId).emit('new-message', data.message);
  });
  
  socket.on('typing', (data) => {
    socket.to(data.groupId).emit('user-typing', data);
  });

  const broadcastParticipants = async (whiteboardId) => {
    try {
      const sockets = await io.in(whiteboardId).fetchSockets();
      const participants = sockets
        .map((sock) => sock.data.whiteboardUser)
        .filter(Boolean);
      io.to(whiteboardId).emit('whiteboard-participants', participants);
    } catch (err) {
      console.error('Failed to broadcast participants:', err);
    }
  };

  socket.on('join-whiteboard', ({ whiteboardId, user }) => {
    socket.join(whiteboardId);
    socket.data.whiteboardId = whiteboardId;
    socket.data.whiteboardUser = {
      id: socket.id,
      name: user?.name || 'Anonymous'
    };
    console.log(`Socket ${socket.id} joined whiteboard ${whiteboardId}`);
    broadcastParticipants(whiteboardId);
  });

  socket.on('leave-whiteboard', (whiteboardId) => {
    socket.leave(whiteboardId);
    console.log(`Socket ${socket.id} left whiteboard ${whiteboardId}`);
    broadcastParticipants(whiteboardId);
  });

  socket.on('whiteboard-stroke', (data) => {
    if (!data?.whiteboardId || !data.stroke) return;
    socket.to(data.whiteboardId).emit('whiteboard-stroke', { stroke: data.stroke });
  });

  socket.on('whiteboard-clear', (data) => {
    if (!data?.whiteboardId) return;
    socket.to(data.whiteboardId).emit('whiteboard-clear');
  });

  socket.on('disconnect', () => {
    if (socket.data.whiteboardId) {
      broadcastParticipants(socket.data.whiteboardId);
    }
    console.log('User disconnected:', socket.id);
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({ 
    message: err.message || 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════╗`);
  console.log(`║     StudyConnect AI Server Running       ║`);
  console.log(`║     Port: ${PORT}                          ║`);
  console.log(`║     Env:  ${process.env.NODE_ENV || 'development'}                    ║`);
  console.log(`╚══════════════════════════════════════════╝`);
});

module.exports = { io };
