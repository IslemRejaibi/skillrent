import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { AppError } from '../utils/AppError';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
    });
    return;
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const details: Record<string, string[]> = {};
    const mongoErr = err as unknown as { errors: Record<string, { message: string }> };
    Object.keys(mongoErr.errors || {}).forEach((key) => {
      details[key] = [mongoErr.errors[key].message];
    });
    res.status(422).json({ success: false, error: 'Validation failed', details });
    return;
  }

  // Mongoose duplicate key
  if ((err as { code?: number }).code === 11000) {
    const mongoErr = err as unknown as { keyValue: Record<string, unknown> };
    const field = Object.keys(mongoErr.keyValue || {})[0];
    res.status(409).json({ success: false, error: `${field} already exists` });
    return;
  }

  // JWT errors handled in auth middleware — anything reaching here is unexpected
  logger.error('Unhandled error', { err: err.message, stack: err.stack, url: req.url });
  res.status(500).json({ success: false, error: 'Internal server error' });
};

export const notFound = (_req: Request, res: Response): void => {
  res.status(404).json({ success: false, error: 'Route not found' });
};
