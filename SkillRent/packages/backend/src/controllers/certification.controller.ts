/**
 * Certification Controller — Skill Academy
 */
import { Request, Response, NextFunction } from 'express';
import { CertificationModel as Certification } from '../models/Certification.model';

export async function getCertifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query: any = {};
    if (req.query.category) query.category = req.query.category;
    const certs = await Certification.find(query).sort({ createdAt: -1 }).lean();
    res.json(certs);
  } catch (err) { next(err); }
}

export async function getCertification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cert = await Certification.findById(req.params.id).lean();
    if (!cert) { res.status(404).json({ error: 'Certification not found' }); return; }
    res.json(cert);
  } catch (err) { next(err); }
}

export async function attemptCertification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cert = await Certification.findById(req.params.id);
    if (!cert) { res.status(404).json({ error: 'Certification not found' }); return; }
    const { answers } = req.body;
    const questions = (cert as any).questions || [];
    let correct = 0;
    questions.forEach((q: any, i: number) => {
      if (answers[i] === q.correctAnswer) correct++;
    });
    const score = Math.round((correct / Math.max(questions.length, 1)) * 100);
    const passed = score >= 80;
    res.json({ score, passed, correctCount: correct, totalQuestions: questions.length });
  } catch (err) { next(err); }
}

export async function createCertification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as any).user._id;
    const cert = await Certification.create({ ...req.body, createdBy: userId, status: 'pending' });
    res.status(201).json(cert);
  } catch (err) { next(err); }
}
