/**
 * Skill Squad Controller
 */
import { Request, Response, NextFunction } from 'express';
import * as squadService from '../services/squad.service';

export async function createSquad(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const { missionId, memberUserIds, totalBudget } = req.body;
    const squad = await squadService.createSquad(missionId, userId, memberUserIds, totalBudget);
    res.status(201).json(squad);
  } catch (err) { next(err); }
}

export async function getSquad(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { SquadModel } = await import('../models/Squad.model');
    const squad = await SquadModel.findById(req.params.id).populate('members.userId', 'username displayName avatar').lean();
    if (!squad) { res.status(404).json({ error: 'Squad not found' }); return; }
    res.json(squad);
  } catch (err) { next(err); }
}

export async function acceptSquad(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const ok = await squadService.acceptSquadInvite(req.params.id, userId);
    if (!ok) { res.status(400).json({ error: 'Cannot accept' }); return; }
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function completeSquad(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ok = await squadService.completeSquad(req.params.id);
    if (!ok) { res.status(400).json({ error: 'Cannot complete' }); return; }
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function getUserSquads(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const squads = await squadService.getUserSquads(userId);
    res.json(squads);
  } catch (err) { next(err); }
}
