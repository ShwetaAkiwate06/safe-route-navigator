require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const socketIo = require('socket.io');

// Initialize Express App
const app = express();
const server = http.createServer(app);



// Socket.IO Setup
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Global middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-travel')
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Socket.io Handling
io.on('connection', (socket) => {
  console.log('🟢 Client connected:', socket.id);

  socket.on('join-area', (areaId) => {
    socket.join(`area-${areaId}`);
  });

  socket.on('new-report', (report) => {
    io.to(`area-${report.areaId}`).emit('report-added', report);
  });

  socket.on('emergency-alert', (alert) => {
    io.emit('emergency-notification', alert);
  });

  socket.on('disconnect', () => {
    console.log('🔴 Client disconnected:', socket.id);
  });
});

app.set('io', io);

// Import Routes
const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const safetyRoutes = require('./routes/safety'); // OLD
const emergencyRoutes = require('./routes/emergency');
const routeScore = require('./routes/routeScore'); // NEW REAL SCORE ENGINE

// Register Routes (ORDER MATTERS)
// 🔥 Real scoring route MUST be above /api/safety
app.use('/api/safety/score-route', routeScore);
console.log("📌 Mounted scoring route at /api/safety/score-route");

// Other Routes
app.use('/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/safety', safetyRoutes); // Older basic safety routes
app.use('/api/emergency', emergencyRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    websocketClients: io.engine.clientsCount
  });
});

// Root Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Travel Safe Journey API',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      reports: '/api/reports',
      safety: '/api/safety',
      safetyScore: '/api/safety/score-route',
      emergency: '/api/emergency',
      health: '/api/health'
    }
  });
});

// Debug Route
app.get('/debug-routes', (req, res) => {
  const routes = [];

  app._router.stack.forEach((layer) => {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
      routes.push(`${methods} ${layer.route.path}`);
    } else if (layer.name === 'router') {
      routes.push(`ROUTER → ${layer.regexp}`);
    }
  });

  res.json({
    success: true,
    routes
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('🔥 Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:3000"}`);
  console.log(`🛣 Safety scoring endpoint: POST http://localhost:${PORT}/api/safety/score-route`);
});
