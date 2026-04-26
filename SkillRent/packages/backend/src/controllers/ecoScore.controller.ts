/**
 * Eco Score Controller
 */
import { Request, Response, NextFunction } from 'express';
import * as ecoService from '../services/ecoScore.service';

export async function getMyEcoScore(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { UserModel } = await import('../models/User.model');
    const user = await UserModel.findById((req as any).user._id).select('ecoScore').lean();
    res.json((user as any)?.ecoScore || { totalCo2Saved: 0 });
  } catch (err) { next(err); }
}

export async function getZoneEcoScore(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    if (isNaN(lat) || isNaN(lng)) { res.status(400).json({ error: 'lat/lng required' }); return; }
    const eco = await ecoService.getZoneEcoScore(lat, lng);
    res.json(eco);
  } catch (err) { next(err); }
}

export async function getPlatformEcoScore(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const eco = await ecoService.getPlatformEcoScore();
    res.json(eco);
  } catch (err) { next(err); }
}

export async function getEcoLeaderboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { UserModel } = await import('../models/User.model');
    const leaders = await UserModel.find({ 'ecoScore.totalCo2Saved': { $gt: 0 } })
      .select('username displayName avatar ecoScore')
      .sort({ 'ecoScore.totalCo2Saved': -1 })
      .limit(50).lean();
    res.json(leaders);
  } catch (err) { next(err); }
}
