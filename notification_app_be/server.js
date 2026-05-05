const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with CORS
const io = new Server(server, {
  cors: { origin: '*' }
});

// Connect to MongoDB
connectDB();

app.use(cors());
app.use(express.json());

// Middleware to inject io instance into requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Mount Routes
app.use('/api/v1/notifications', notificationRoutes);

// Real-Time Socket.io Connection Handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Clients join a room specifically for their userId
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their personal room`);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
