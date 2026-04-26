/**
 * Surge Middleware
 * Attaches current surge multiplier to mission-related requests.
 */
import { Request, Response, NextFunction } from 'express';
import { surgeService } from '../services/surge.service';
import { logger } from '../config/logger';

/**
 * Inject surge data into the request based on location + category.
 * Reads lat/lng from query or body and attaches surge info to req.surge.
 */
export async function attachSurgeData(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.body?.lat || req.query?.lat as string);
    const lng = parseFloat(req.body?.lng || req.query?.lng as string);
    const category = req.body?.category || req.query?.category as string;

    if (!isNaN(lat) && !isNaN(lng) && category) {
      const multiplier = await surgeService.getMultiplierForZone(lat, lng, category);
      const level = surgeService.getSurgeLevel(multiplier);
      (req as any).surge = { multiplier, level, isExempt: multiplier === 1.0 };
    } else {
      (req as any).surge = { multiplier: 1.0, level: 'normal', isExempt: false };
    }
  } catch (err) {
    logger.warn('Surge middleware failed, defaulting to 1.0x', { err });
    (req as any).surge = { multiplier: 1.0, level: 'normal', isExempt: false };
  }
  next();
}
