import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.model';
import { logger } from '../config/logger';

let io: Server | null = null;

export const getSocketServer = (): Server | null => io;

export const initSocketServer = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; role: string };
      const user = await UserModel.findById(decoded.id).select('_id role username isSuspended');
      if (!user || user.isSuspended) return next(new Error('User not found or suspended'));
      (socket as Socket & { userId: string; userRole: string }).userId = user.id;
      (socket as Socket & { userId: string; userRole: string }).userRole = user.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const typedSocket = socket as Socket & { userId: string; userRole: string };
    const userId = typedSocket.userId;
    logger.debug('Socket connected', { userId, socketId: socket.id });

    // Join personal room
    socket.join(`user:${userId}`);

    socket.on('join_room', (conversationId: string) => {
      socket.join(`conv:${conversationId}`);
    });

    socket.on('leave_room', (conversationId: string) => {
      socket.leave(`conv:${conversationId}`);
    });

    socket.on('typing_start', (conversationId: string) => {
      socket.to(`conv:${conversationId}`).emit('typing_indicator', { userId, conversationId, isTyping: true });
    });

    socket.on('typing_stop', (conversationId: string) => {
      socket.to(`conv:${conversationId}`).emit('typing_indicator', { userId, conversationId, isTyping: false });
    });

    socket.on('update_location', async (payload: { lat: number; lng: number }) => {
      try {
        await UserModel.findByIdAndUpdate(userId, {
          'location.coordinates.coordinates': [payload.lng, payload.lat],
          'stats.lastActiveDate': new Date(),
        });
        // Broadcast to followers/nearby users
        socket.broadcast.emit('user_location_update', { userId, coords: payload });
      } catch (err) {
        logger.warn('Location update failed', { userId, err });
      }
    });

    socket.on('set_availability_status', async (status: boolean) => {
      try {
        await UserModel.findByIdAndUpdate(userId, {
          'availability.isAvailableNow': status,
          'availability.availableUntil': status ? new Date(Date.now() + 4 * 60 * 60 * 1000) : undefined,
        });
      } catch (err) {
        logger.warn('Availability update failed', { userId, err });
      }
    });

    // Stream events
    socket.on('join_stream', (streamId: string) => {
      socket.join(`stream:${streamId}`);
      io?.to(`stream:${streamId}`).emit('stream_viewer_update', { streamId, count: io.sockets.adapter.rooms.get(`stream:${streamId}`)?.size || 0 });
    });

    socket.on('leave_stream', (streamId: string) => {
      socket.leave(`stream:${streamId}`);
      io?.to(`stream:${streamId}`).emit('stream_viewer_update', { streamId, count: io.sockets.adapter.rooms.get(`stream:${streamId}`)?.size || 0 });
    });

    socket.on('stream_message', (payload: { streamId: string; content: string }) => {
      io?.to(`stream:${payload.streamId}`).emit('stream_message', { streamId: payload.streamId, message: { userId, content: payload.content, createdAt: new Date() } });
    });

    socket.on('stream_tip', async (payload: { streamId: string; amount: number }) => {
      try {
        const { walletService } = await import('../services/wallet.service');
        const { SkillStreamModel } = await import('../models/SkillStream.model');
        const stream = await SkillStreamModel.findById(payload.streamId).select('skilleeId');
        if (stream) {
          await walletService.processTip(userId, stream.skilleeId.toString(), payload.amount, payload.streamId);
          io?.to(`stream:${payload.streamId}`).emit('stream_message', {
            streamId: payload.streamId,
            message: { userId, type: 'tip', amount: payload.amount, createdAt: new Date() },
          });
        }
      } catch (err) {
        logger.warn('Stream tip failed', { err });
      }
    });

    // Squad room
    socket.on('join_squad_room', (squadId: string) => {
      socket.join(`squad:${squadId}`);
    });

    socket.on('disconnect', () => {
      logger.debug('Socket disconnected', { userId, socketId: socket.id });
    });
  });

  return io;
};

export const broadcastNewMission = (mission: unknown, nearbyUserIds: string[]): void => {
  nearbyUserIds.forEach((userId) => {
    io?.to(`user:${userId}`).emit('mission_new', mission);
  });
};
