import Redis from 'ioredis';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const RedisMock = require('ioredis-mock');
import { logger } from './logger';

let redisClient: Redis = new RedisMock();
let usingMock = true;

export const getRedisClient = (): Redis => redisClient;

export const isRedisMock = (): boolean => usingMock;

export const connectRedis = async (): Promise<void> => {
  const isDev = process.env.NODE_ENV !== 'production';
  const url = process.env.REDIS_URL || 'redis://localhost:6379';

  try {
    const client = new Redis(url, {
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => {
        // Don't retry in dev mode - fall back to mock quickly
        if (isDev && times > 1) return null;
        return null;
      },
      lazyConnect: true,
      connectTimeout: 3000,
      enableOfflineQueue: false,
    });

    // Set a timeout for the connection attempt
    const connectionTimeout = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout')), 5000)
    );

    await Promise.race([
      new Promise<void>((resolve, reject) => {
        client.once('connect', () => {
          client.removeAllListeners('error');
          resolve();
        });
        client.once('error', reject);
        client.connect().catch(reject);
      }),
      connectionTimeout,
    ]);

    redisClient = client;
    usingMock = false;
    client.on('error', (err) => logger.error('Redis error', { err }));
    client.on('reconnecting', () => logger.warn('Redis reconnecting'));
    logger.info('Redis connected');
  } catch {
    // Reset to mock client in case previous client was partially connected
    redisClient = new RedisMock();
    usingMock = true;
    
    if (!isDev) {
      throw new Error(`Redis connection failed: ${url}. Redis is required in production.`);
    }
    logger.warn('Redis unavailable — using in-memory mock (dev only). Set REDIS_URL for full functionality.');
  }
};

export const cache = {
  get: async <T>(key: string): Promise<T | null> => {
    try {
      const val = await redisClient.get(key);
      return val ? (JSON.parse(val) as T) : null;
    } catch {
      return null;
    }
  },

  set: async <T>(key: string, value: T, ttlSeconds?: number): Promise<void> => {
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await redisClient.setex(key, ttlSeconds, serialized);
      } else {
        await redisClient.set(key, serialized);
      }
    } catch {
      // cache miss is acceptable
    }
  },

  del: async (key: string): Promise<void> => {
    try {
      await redisClient.del(key);
    } catch {
      // silent fail
    }
  },

  exists: async (key: string): Promise<boolean> => {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch {
      return false;
    }
  },

  increment: async (key: string, ttlSeconds?: number): Promise<number> => {
    try {
      const count = await redisClient.incr(key);
      if (ttlSeconds && count === 1) {
        await redisClient.expire(key, ttlSeconds);
      }
      return count;
    } catch {
      return 1;
    }
  },
};
