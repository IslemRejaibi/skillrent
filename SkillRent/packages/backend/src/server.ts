import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { initSocketServer } from './socket/socket';
import apiRouter from './routes/index';
import { errorHandler, notFound } from './middleware/error.middleware';
import { globalLimiter } from './middleware/rateLimiter.middleware';
import { logger } from './config/logger';

const app = express();
const httpServer = http.createServer(app);

// Security
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.use(mongoSanitize());

// Body & Cookies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(compression());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
}

// Rate limiting
app.use('/api', globalLimiter);

// Routes
app.use('/api/v1', apiRouter);

// Bull Board (admin queues monitoring)
if (process.env.NODE_ENV !== 'production') {
  (async () => {
    try {
      const { createBullBoard } = await import('@bull-board/api' as string);
      const { BullAdapter } = await import('@bull-board/api/bullAdapter' as string);
      const { ExpressAdapter } = await import('@bull-board/express' as string);
      const { missionExpiryQueue, evaluationQueue, trustScoreQueue, dnaQueue, notificationDigestQueue, prophecyQueue } = await import('./services/queue.service');

      const serverAdapter = new ExpressAdapter();
      serverAdapter.setBasePath('/admin/queues');
      createBullBoard({
        queues: [missionExpiryQueue, evaluationQueue, trustScoreQueue, dnaQueue, notificationDigestQueue, prophecyQueue].map((q: any) => new BullAdapter(q)),
        serverAdapter,
      });
      app.use('/admin/queues', serverAdapter.getRouter());
      logger.info('Bull Board available at /admin/queues');
    } catch (err) {
      logger.info('Bull Board not available (optional dependency)');
    }
  })();
}

// 404 & Error handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async (): Promise<void> => {
  try {
    await connectDatabase();
    await connectRedis();
    initSocketServer(httpServer);

    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV}]`);
    });
  } catch (err) {
    logger.error('Server startup failed', { err });
    process.exit(1);
  }
};

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down');
  httpServer.close(() => process.exit(0));
});

start();

export { app, httpServer };
