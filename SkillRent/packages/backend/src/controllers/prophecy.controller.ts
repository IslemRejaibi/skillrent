/**
 * Prophecy Controller
 */
import { Request, Response, NextFunction } from 'express';
import { generateProphecy } from '../services/ai/prophecy.service';

export async function getZoneProphecy(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const category = req.query.category as string || 'tech';
    if (isNaN(lat) || isNaN(lng)) { res.status(400).json({ error: 'lat/lng required' }); return; }
    const prophecy = await generateProphecy(category, lat, lng, []);
    res.json(prophecy);
  } catch (err) { next(err); }
}

export async function getProphecyMap(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ProphecyCache = (await import('../models/ProphecyCache.model')).default;
    const caches = await ProphecyCache.find({ validUntil: { $gte: new Date() } }).lean();
    res.json(caches);
  } catch (err) { next(err); }
}

export async function getCategoryProphecy(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const prophecy = await generateProphecy(req.params.category, lat || 0, lng || 0, []);
    res.json(prophecy);
  } catch (err) { next(err); }
}
