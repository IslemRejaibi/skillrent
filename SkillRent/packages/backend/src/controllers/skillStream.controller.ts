/**
 * Skill Stream Controller
 */
import { Request, Response, NextFunction } from 'express';
import * as streamService from '../services/stream.service';

export async function startStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const { title, category } = req.body;
    const stream = await streamService.startStream(userId, title, category);
    res.status(201).json(stream);
  } catch (err) { next(err); }
}

export async function getLiveStreams(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const streams = await streamService.getLiveStreams();
    res.json(streams);
  } catch (err) { next(err); }
}

export async function getStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stream = await streamService.getStreamById(req.params.id);
    if (!stream) { res.status(404).json({ error: 'Stream not found' }); return; }
    res.json(stream);
  } catch (err) { next(err); }
}

export async function endStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stream = await streamService.endStream(req.params.id);
    if (!stream) { res.status(404).json({ error: 'Stream not found' }); return; }
    res.json(stream);
  } catch (err) { next(err); }
}

export async function tipStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await streamService.addTip(req.params.id, req.body.amount);
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function getUserStreams(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const streams = await streamService.getUserStreams(req.params.userId);
    res.json(streams);
  } catch (err) { next(err); }
}
