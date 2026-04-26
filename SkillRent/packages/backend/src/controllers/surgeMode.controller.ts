/**
 * Surge Mode Controller
 */
import { Request, Response, NextFunction } from 'express';
import { surgeService } from '../services/surge.service';
import SurgeZone from '../models/SurgeZone.model';

export async function getZoneSurge(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const category = req.query.category as string || 'tech';
    if (isNaN(lat) || isNaN(lng)) { res.status(400).json({ error: 'lat/lng required' }); return; }
    const multiplier = await surgeService.getMultiplierForZone(lat, lng, category);
    const level = surgeService.getSurgeLevel(multiplier);
    res.json({ multiplier, level, category, zone: { lat, lng } });
  } catch (err) { next(err); }
}

export async function getSurgeMapData(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const zones = await SurgeZone.find({ currentMultiplier: { $gt: 1.0 } })
      .sort({ currentMultiplier: -1 })
      .limit(50)
      .lean();
    res.json(zones);
  } catch (err) { next(err); }
}

export async function getSurgeHistoryData(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const zone = await SurgeZone.findOne({
      'zone.lat': { $gte: lat - 0.02, $lte: lat + 0.02 },
      'zone.lng': { $gte: lng - 0.02, $lte: lng + 0.02 },
    }).select('history').lean();
    res.json(zone?.history || []);
  } catch (err) { next(err); }
}
