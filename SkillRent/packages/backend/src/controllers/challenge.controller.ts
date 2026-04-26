/**
 * Challenge Controller — Skill Arena
 */
import { Request, Response, NextFunction } from 'express';
import { ChallengeModel as Challenge } from '../models/Challenge.model';

export async function getChallenges(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const challenges = await Challenge.find().sort({ deadline: -1 }).lean();
    res.json(challenges);
  } catch (err) { next(err); }
}

export async function getChallenge(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const challenge = await Challenge.findById(req.params.id).lean();
    if (!challenge) { res.status(404).json({ error: 'Challenge not found' }); return; }
    res.json(challenge);
  } catch (err) { next(err); }
}

export async function submitEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) { res.status(404).json({ error: 'Challenge not found' }); return; }
    (challenge as any).submissions = (challenge as any).submissions || [];
    (challenge as any).submissions.push({ userId, mediaUrl: req.body.mediaUrl, description: req.body.description, submittedAt: new Date(), votes: 0 });
    await challenge.save();
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function voteSubmission(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) { res.status(404).json({ error: 'Challenge not found' }); return; }
    const sub = (challenge as any).submissions?.find((s: any) => s._id?.toString() === req.params.submissionId);
    if (sub) { sub.votes = (sub.votes || 0) + 1; await challenge.save(); }
    res.json({ success: true });
  } catch (err) { next(err); }
}
