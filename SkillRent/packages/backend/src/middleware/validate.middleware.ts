import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

export const validate =
  (schema: ZodSchema, target: 'body' | 'query' | 'params' = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details: Record<string, string[]> = {};
      result.error.errors.forEach((err) => {
        const field = err.path.join('.');
        if (!details[field]) details[field] = [];
        details[field].push(err.message);
      });
      return next(Object.assign(new AppError('Validation failed', 422), { details }));
    }
    (req as Request & { [key: string]: unknown })[target] = result.data;
    next();
  };
