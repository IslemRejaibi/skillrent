import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.model';
import { AppError } from '../utils/AppError';

export interface AuthRequest extends Request {
  user?: { id: string; role: string; email: string };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token =
      req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : req.cookies?.accessToken;

    if (!token) return next(new AppError('Authentication required', 401));

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; role: string; email: string; iat: number };
    const user = await UserModel.findById(decoded.id).select('_id role email isSuspended isEmailVerified');

    if (!user) return next(new AppError('User not found', 401));
    if (user.isSuspended) return next(new AppError('Account suspended', 403));

    req.user = { id: user._id.toString(), role: user.role, email: user.email };
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) return next(new AppError('Token expired', 401));
    if (err instanceof jwt.JsonWebTokenError) return next(new AppError('Invalid token', 401));
    next(err);
  }
};

export const requireRole = (...roles: string[]) =>
  (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }
    next();
  };

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const token =
      req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : req.cookies?.accessToken;

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; role: string; email: string };
      req.user = decoded;
    }
  } catch {
    // optional — ignore errors
  }
  next();
};
