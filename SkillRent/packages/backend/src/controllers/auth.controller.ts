import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { setRefreshTokenCookie, clearRefreshTokenCookie, verifyRefreshToken } from '../utils/jwt';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import { AuthRequest } from '../middleware/auth.middleware';

export const authController = {
  register: catchAsync(async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken } = await authService.register(req.body);
    setRefreshTokenCookie(res, refreshToken);
    res.status(201).json({ success: true, data: { user, accessToken, expiresIn: 15 * 60 } });
  }),

  login: catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.login(email, password);
    setRefreshTokenCookie(res, refreshToken);
    res.json({ success: true, data: { user, accessToken, expiresIn: 15 * 60 } });
  }),

  googleAuth: catchAsync(async (req: Request, res: Response) => {
    const { idToken } = req.body;
    if (!idToken) throw new AppError('idToken required', 400);
    const { user, accessToken, refreshToken, isNew } = await authService.googleAuth(idToken);
    setRefreshTokenCookie(res, refreshToken);
    res.json({ success: true, data: { user, accessToken, isNew, expiresIn: 15 * 60 } });
  }),

  refresh: catchAsync(async (req: Request, res: Response) => {
    const token = req.cookies?.refreshToken;
    if (!token) throw new AppError('Refresh token missing', 401);
    const { accessToken } = await authService.refreshToken(token);
    res.json({ success: true, data: { accessToken, expiresIn: 15 * 60 } });
  }),

  logout: catchAsync(async (req: AuthRequest, res: Response) => {
    if (req.user) await authService.logout(req.user.id);
    clearRefreshTokenCookie(res);
    res.json({ success: true, message: 'Logged out' });
  }),

  verifyEmail: catchAsync(async (req: Request, res: Response) => {
    const { token } = req.query;
    if (!token || typeof token !== 'string') throw new AppError('Token required', 400);
    await authService.verifyEmail(token);
    res.json({ success: true, message: 'Email verified' });
  }),

  forgotPassword: catchAsync(async (req: Request, res: Response) => {
    await authService.forgotPassword(req.body.email);
    res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
  }),

  resetPassword: catchAsync(async (req: Request, res: Response) => {
    const { token, password } = req.body;
    await authService.resetPassword(token, password);
    res.json({ success: true, message: 'Password reset successfully' });
  }),
};
