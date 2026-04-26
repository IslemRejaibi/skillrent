/**
 * Skill Future Controller
 */
import { Request, Response, NextFunction } from 'express';
import * as futureService from '../services/future.service';

export async function getAvailableFutures(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const futures = await futureService.getAvailableFutures({ category: req.query.category as string });
    res.json(futures);
  } catch (err) { next(err); }
}

export async function createFuture(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const future = await futureService.createFutureSlot(userId, { ...req.body, scheduledAt: new Date(req.body.scheduledAt) });
    res.status(201).json(future);
  } catch (err) { next(err); }
}

export async function getFuture(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { SkillFutureModel } = await import('../models/SkillFuture.model');
    const future = await SkillFutureModel.findById(req.params.id).populate('skilleeId seekerId', 'username displayName avatar').lean();
    if (!future) { res.status(404).json({ error: 'Not found' }); return; }
    res.json(future);
  } catch (err) { next(err); }
}

export async function bookFuture(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const future = await futureService.bookFuture(req.params.id, userId);
    if (!future) { res.status(400).json({ error: 'Cannot book' }); return; }
    res.json(future);
  } catch (err) { next(err); }
}

export async function rescheduleFuture(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const future = await futureService.rescheduleFuture(req.params.id, new Date(req.body.newDate));
    if (!future) { res.status(400).json({ error: 'Cannot reschedule' }); return; }
    res.json(future);
  } catch (err) { next(err); }
}

export async function cancelFuture(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const future = await futureService.cancelFuture(req.params.id);
    res.json(future);
  } catch (err) { next(err); }
}

export async function getUserFutures(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const futures = await futureService.getUserFutures(userId);
    res.json(futures);
  } catch (err) { next(err); }
}
