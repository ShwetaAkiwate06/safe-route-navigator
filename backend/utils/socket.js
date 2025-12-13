const socketIO = require('socket.io');

let io;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });
  
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    socket.on('join-area', (areaId) => {
      socket.join(`area-${areaId}`);
      console.log(`Client ${socket.id} joined area ${areaId}`);
    });
    
    socket.on('leave-area', (areaId) => {
      socket.leave(`area-${areaId}`);
      console.log(`Client ${socket.id} left area ${areaId}`);
    });
    
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
  
  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

const emitToArea = (areaId, event, data) => {
  const io = getIO();
  io.to(`area-${areaId}`).emit(event, data);
};

const emitToAll = (event, data) => {
  const io = getIO();
  io.emit(event, data);
};

module.exports = { initSocket, getIO, emitToArea, emitToAll };