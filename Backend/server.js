import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { Server as SocketIOServer } from 'socket.io';
import { connectDB } from './Config/db.js';


// Routes
import authRoutes from './Routes/auth.routes.js';
import usersRoutes from './Routes/users.routes.js';
import channelsRoutes from './Routes/channels.routes.js';
import messaagesRoutes from './Routes/messages.routes.js';
import { verifyToken } from './Utils/jwt.js';


const app = express();
const server = http.createServer(app);


const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});


// Basic middleware
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());


// API health
app.get('/api/health', (req, res) => res.json({ ok: true }));


// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/channels', channelsRoutes);
app.use('/api/messages', messaagesRoutes);


io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    console.log("Token received:", token);

    if (!token) {
      return next(new Error("No token provided"));
    }

    const user = await verifyToken(token);
    socket.user = user; // attach user { id, role, name }
    next();
  } catch (err) {
    console.error("JWT Verification Error:", err);
    next(new Error("Invalid token"));
  }
});

// Socket.IO events
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.user.name}`);

  // Join channel room
  socket.on('joinChannel', (channelId) => {
    socket.join(channelId);
    console.log(`${socket.user.name} joined channel ${channelId}`);
  });

  // Send message event
  socket.on('sendMessage', async ({ channelId, text }) => {
    try {
      const channel = await channel.findById(channelId);
      if (!channel || !channel.members.includes(socket.user.id)) {
        return; // not authorized
      }

      // Detect tasks and links
      const isTask = text.toLowerCase().startsWith("task:") || text.toLowerCase().startsWith("todo:");
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      const urls = text.match(urlRegex);
      const isLink = urls && urls.length > 0;

      const message = await message.create({
        channel: channelId,
        sender: socket.user.id,
        text,
        isTask,
        isLink,
        linkUrl: isLink ? urls[0] : null
      });

      const populated = await message.populate('sender', 'name email role');

      // Emit to everyone in that channel
      io.to(channelId).emit('newMessage', populated);
    } catch (err) {
      console.error(err);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.user.name}`);
  });
});



// Start
const PORT = process.env.PORT || 5000;
(async () => {
  await connectDB(process.env.MONGO_URI);
 server.listen(PORT, () => console.log(`🚀 Server listening on ${PORT}`));
})();