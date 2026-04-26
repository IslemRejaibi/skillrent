/**
 * Pulse Controller — Neighbourhood economy dashboard
 */
import { Request, Response, NextFunction } from 'express';
import { getZonePulse } from '../services/pulse.service';

export async function getZonePulseData(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.params.lat);
    const lng = parseFloat(req.params.lng);
    if (isNaN(lat) || isNaN(lng)) { res.status(400).json({ error: 'Invalid coordinates' }); return; }
    const pulse = await getZonePulse(lat, lng);
    res.json(pulse);
  } catch (err) { next(err); }
}

export async function getCityPulse(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Simplified: map city slugs to coordinates
    const cityCoords: Record<string, [number, number]> = {
      paris: [48.8566, 2.3522], london: [51.5074, -0.1278], casablanca: [33.5731, -7.5898],
    };
    const coords = cityCoords[req.params.citySlug];
    if (!coords) { res.status(404).json({ error: 'City not found' }); return; }
    const pulse = await getZonePulse(coords[0], coords[1], 10);
    res.json(pulse);
  } catch (err) { next(err); }
}

export async function getEmbedPulse(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const lat = parseFloat(req.params.lat);
    const lng = parseFloat(req.params.lng);
    const pulse = await getZonePulse(lat, lng);
    res.setHeader('Content-Type', 'text/html');
    res.send(`<!DOCTYPE html><html><head><title>Skill Rent Pulse</title></head><body><h1>Neighbourhood Pulse</h1><p>Missions this week: ${pulse.missionsThisWeek}</p><p>Active Skillees: ${pulse.activeSkillees}</p></body></html>`);
  } catch (err) { next(err); }
}
