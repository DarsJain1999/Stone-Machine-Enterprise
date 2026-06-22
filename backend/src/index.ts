import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { prisma } from './prisma';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Stone & Machine Backend is running' });
});

import routes from './routes';
import { errorHandler } from './middleware/errorHandler';

app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.url}`);
  next();
});

app.use('/api', routes);
app.use(errorHandler);

// ─── Socket.io Logic ────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.id);

  socket.on('join_chat', (userId) => {
    socket.join(`chat_${userId}`);
    // If the user joining is an admin, also join the admin broadcast room
    // Note: in a real app, we'd verify the role here from the socket handshake/auth
    console.log(`User ${userId} joined their chat room`);
  });

  socket.on('join_admins', () => {
    socket.join('admins');
    console.log('Admin joined the support broadcast room');
  });

  socket.on('send_message', async (data) => {
    const { userId, content, isAdmin } = data;
    try {
      const message = await prisma.chatMessage.create({
        data: { userId, content, isAdmin }
      });
      
      // Emit to the specific user's chat room
      io.to(`chat_${userId}`).emit('receive_message', message);
      
      // PERSISTENT NOTIFICATIONS
      if (!isAdmin) {
        // User sent message -> Notify Admins
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        await Promise.all(admins.map((admin: any) => 
          prisma.notification.create({
            data: {
              userId: admin.id,
              title: 'New Support Message',
              message: `New message from user: ${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`,
              type: 'INFO'
            }
          })
        ));

        // Alert online admins via socket for real-time list update
        io.to('admins').emit('new_message_alert', {
          userId,
          message: content,
          timestamp: message.createdAt
        });
        
        // Also emit a general notification event if the frontend listens to it
        io.to('admins').emit('new_notification');
      } else {
        // Admin sent message -> Notify specific User
        await prisma.notification.create({
          data: {
            userId,
            title: 'Support Response',
            message: `Admin: ${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`,
            type: 'SUCCESS'
          }
        });
        io.to(`chat_${userId}`).emit('new_notification');
      }
    } catch (error) {
      console.error('Socket message save failed:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

