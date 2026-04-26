/**
 * Skill DNA Controller
 */
import { Request, Response, NextFunction } from 'express';
import { skillDnaService } from '../services/skillDna.service';
import { UserModel } from '../models/User.model';

export async function getSkillDna(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await UserModel.findById(req.params.userId).select('skillDna').lean();
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.json(user.skillDna);
  } catch (err) { next(err); }
}

export async function regenerateDna(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const dna = await skillDnaService.regenerate(userId);
    res.json(dna);
  } catch (err) { next(err); }
}

export async function exportDna(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await UserModel.findById(req.params.userId).select('skillDna').lean();
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.json({ dna: user.skillDna, format: req.query.format || 'json' });
  } catch (err) { next(err); }
}

export async function compareDna(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userIdA, userIdB } = req.body;
    const comparison = await skillDnaService.getComparison(userIdA, userIdB);
    res.json(comparison);
  } catch (err) { next(err); }
}
