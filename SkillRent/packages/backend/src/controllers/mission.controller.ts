import { Response } from 'express';
import { missionService } from '../services/mission.service';
import { catchAsync } from '../utils/catchAsync';
import { AuthRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import { uploadToCloudinary } from '../config/cloudinary';

export const missionController = {
  createMission: catchAsync(async (req: AuthRequest, res: Response) => {
    let photoUrl: string | undefined;
    if (req.file) {
      const { url } = await uploadToCloudinary(req.file.buffer, 'missions');
      photoUrl = url;
    }
    const mission = await missionService.createMission(req.user!.id, { ...req.body, photoUrl });
    res.status(201).json({ success: true, data: mission });
  }),

  getFeed: catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await missionService.getFeed(req.query as never, req.user?.id);
    res.json({ success: true, ...result });
  }),

  getMission: catchAsync(async (req: AuthRequest, res: Response) => {
    const mission = await missionService.getMissionById(req.params.id, req.user?.id);
    res.json({ success: true, data: mission });
  }),

  updateMission: catchAsync(async (req: AuthRequest, res: Response) => {
    const { MissionModel } = await import('../models/Mission.model');
    const mission = await MissionModel.findById(req.params.id);
    if (!mission) throw new AppError('Mission not found', 404);
    if (mission.seekerId.toString() !== req.user!.id) throw new AppError('Not authorized', 403);
    if (!['open'].includes(mission.status)) throw new AppError('Cannot update mission in current state', 400);

    const forbidden = ['seekerId', 'status', 'acceptedBy', 'isSurge', 'surgeMultiplier', 'aiAnalysis'];
    forbidden.forEach((f) => delete req.body[f]);

    Object.assign(mission, req.body);
    await mission.save();
    res.json({ success: true, data: mission });
  }),

  acceptMission: catchAsync(async (req: AuthRequest, res: Response) => {
    const mission = await missionService.acceptMission(req.params.id, req.user!.id);
    res.json({ success: true, data: mission });
  }),

  completeMission: catchAsync(async (req: AuthRequest, res: Response) => {
    const mission = await missionService.completeMission(req.params.id, req.user!.id);
    res.json({ success: true, data: mission });
  }),

  cancelMission: catchAsync(async (req: AuthRequest, res: Response) => {
    const mission = await missionService.cancelMission(req.params.id, req.user!.id);
    res.json({ success: true, data: mission });
  }),

  getNearby: catchAsync(async (req: AuthRequest, res: Response) => {
    const { lat, lng, radius, limit } = req.query;
    if (!lat || !lng) throw new AppError('lat and lng required', 400);
    const missions = await missionService.getNearbyMissions(
      Number(lat), Number(lng), Number(radius) || 5, Number(limit) || 20
    );
    res.json({ success: true, data: missions });
  }),

  postFlash: catchAsync(async (req: AuthRequest, res: Response) => {
    const mission = await missionService.postFlash(req.user!.id, req.body);
    res.status(201).json({ success: true, data: mission });
  }),
};
