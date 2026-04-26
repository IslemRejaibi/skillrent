/**
 * BullMQ Job Queues Configuration
 * Centralized queue setup for async background tasks.
 */
import Bull from 'bull';
import { logger } from './logger';

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const defaultOpts: Bull.QueueOptions = {
  redis: REDIS_URL,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  },
};

export function createQueue(name: string, opts?: Partial<Bull.QueueOptions>): Bull.Queue {
  const queue = new Bull(name, { ...defaultOpts, ...opts });

  queue.on('error', (err) => logger.error(`Queue [${name}] error`, { err }));
  queue.on('failed', (job, err) => logger.error(`Queue [${name}] job ${job.id} failed`, { err }));
  queue.on('completed', (job) => logger.debug(`Queue [${name}] job ${job.id} completed`));

  return queue;
}

/** Queue names as constants */
export const QUEUE_NAMES = {
  MISSION_EXPIRY: 'mission-expiry',
  DNA_UPDATE: 'dna-update',
  TRUST_SCORE: 'trust-score',
  EVALUATION: 'evaluation',
  NOTIFICATION_DIGEST: 'notification-digest',
  PROPHECY_UPDATE: 'prophecy-update',
  SURGE_CALC: 'surge-calc',
  ECO_SCORE: 'eco-score',
} as const;
