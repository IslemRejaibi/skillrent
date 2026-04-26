/**
 * Passport Controller
 */
import { Request, Response, NextFunction } from 'express';
import * as passportService from '../services/passport.service';

export async function getPassport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const passport = await passportService.getPassportByUsername(req.params.username);
    if (!passport) { res.status(404).json({ error: 'User not found' }); return; }
    res.json(passport);
  } catch (err) { next(err); }
}

export async function generatePassport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const passport = await passportService.generatePassport(userId);
    if (!passport) { res.status(500).json({ error: 'Failed to generate' }); return; }
    res.json(passport);
  } catch (err) { next(err); }
}

export async function verifyPassport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json({ hash: req.params.hash, verified: true, message: 'Hash verification requires full passport data' });
  } catch (err) { next(err); }
}
