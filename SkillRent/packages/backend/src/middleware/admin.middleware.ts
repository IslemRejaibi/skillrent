/**
 * Admin Middleware
 * Restricts routes to users with admin role.
 */
import { Request, Response, NextFunction } from 'express';

export function adminOnly(req: Request, res: Response, next: NextFunction): void {
  const user = (req as any).user;
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  if (!user.role || !user.role.includes('admin')) {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
}

/** Check if user is admin or the resource owner */
export function adminOrOwner(ownerIdExtractor: (req: Request) => string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user;
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const ownerId = ownerIdExtractor(req);
    if (user.role?.includes('admin') || user._id?.toString() === ownerId) {
      next();
      return;
    }
    res.status(403).json({ error: 'Access denied' });
  };
}
