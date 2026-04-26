import rateLimit, { Options, Store } from 'express-rate-limit';
import { AppError } from '../utils/AppError';

function makeStore(): Store | undefined {
  try {
    // Dynamically check Redis connection at request time, not at module load time
    const { isRedisMock, getRedisClient } = require('../config/redis') as typeof import('../config/redis');
    if (isRedisMock()) return undefined;

    const RedisStore = require('rate-limit-redis').default ?? require('rate-limit-redis');
    return new RedisStore({
      sendCommand: ((...args: string[]) =>
        (getRedisClient() as any).call(...(args as [string, ...string[]]))) as any,
    });
  } catch {
    return undefined;
  }
}

function limiter(opts: Partial<Options>): ReturnType<typeof rateLimit> {
  const store = makeStore();
  return rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    ...(store ? { store } : {}),
    handler: (_req, _res, next) =>
      next(new AppError('Too many requests, please try again later', 429)),
    ...opts,
  });
}

export const globalLimiter = limiter({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
});

export const authLimiter = limiter({
  windowMs: 1 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 5,
  skipSuccessfulRequests: true,
  handler: (_req, _res, next) =>
    next(new AppError('Too many login attempts. Try again in 15 minutes', 429)),
});

export const missionLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  max: 20,
  handler: (_req, _res, next) =>
    next(new AppError('Mission post limit reached. Try again later', 429)),
});

export const flashLimiter = limiter({
  windowMs: 24 * 60 * 60 * 1000, // 24h window, tracked cumulatively in DB — 30-day limit enforced in controller
  max: 3,
  keyGenerator: (req) => (req as { user?: { id: string } }).user?.id || req.ip || 'unknown',
  handler: (_req, _res, next) => next(new AppError('Flash limit: 3 per month', 429)),
});
