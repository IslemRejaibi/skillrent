/**
 * Skill Legacy Controller
 */
import { Request, Response, NextFunction } from 'express';
import * as legacyService from '../services/legacy.service';

export async function getPrograms(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const programs = await legacyService.getPrograms({ category: req.query.category as string, mentorId: req.query.mentorId as string });
    res.json(programs);
  } catch (err) { next(err); }
}

export async function createProgram(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const program = await legacyService.createProgram(userId, req.body);
    res.status(201).json(program);
  } catch (err) { next(err); }
}

export async function enrollInProgram(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const success = await legacyService.enrollLearner(req.params.id, userId);
    if (!success) { res.status(400).json({ error: 'Cannot enroll' }); return; }
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function updateMilestone(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const success = await legacyService.updateMilestoneProgress(req.params.id, userId, parseInt(req.params.milestoneId));
    if (!success) { res.status(400).json({ error: 'Cannot update milestone' }); return; }
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function getEarnings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const earnings = await legacyService.getMentorEarnings(userId);
    res.json(earnings);
  } catch (err) { next(err); }
}
