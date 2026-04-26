import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { UserModel, IUserDocument } from '../models/User.model';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import { cache } from '../config/redis';
import { logger } from '../config/logger';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const authService = {
  async register(data: {
    email: string;
    password: string;
    username: string;
    displayName: string;
    preferredLanguage?: string;
  }): Promise<{ user: IUserDocument; accessToken: string; refreshToken: string }> {
    const existing = await UserModel.findOne({ $or: [{ email: data.email }, { username: data.username.toLowerCase() }] });
    if (existing) {
      throw new AppError(existing.email === data.email ? 'Email already registered' : 'Username taken', 409);
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const avatar = `${process.env.DICEBEAR_URL}/identicon/svg?seed=${data.username}`;

    const user = await UserModel.create({
      email: data.email.toLowerCase(),
      passwordHash: data.password,
      username: data.username.toLowerCase(),
      displayName: data.displayName,
      avatar,
      preferredLanguage: data.preferredLanguage || 'en',
      emailVerificationToken: crypto.createHash('sha256').update(verificationToken).digest('hex'),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await sendVerificationEmail(user.email, verificationToken, user.preferredLanguage).catch((err) =>
      logger.warn('Email send failed on register', { err })
    );

    const accessToken = signAccessToken({ id: user.id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ id: user.id });
    await cache.set(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60);

    return { user, accessToken, refreshToken };
  },

  async login(
    email: string,
    password: string
  ): Promise<{ user: IUserDocument; accessToken: string; refreshToken: string }> {
    const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) throw new AppError('Invalid credentials', 401);
    if (user.isLocked()) throw new AppError('Account locked. Try again later', 423);
    if (user.isSuspended) throw new AppError('Account suspended', 403);

    const valid = await user.comparePassword(password);
    if (!valid) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        user.loginAttempts = 0;
      }
      await user.save();
      throw new AppError('Invalid credentials', 401);
    }

    user.loginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    const accessToken = signAccessToken({ id: user.id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ id: user.id });
    await cache.set(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60);

    return { user, accessToken, refreshToken };
  },

  async googleAuth(idToken: string): Promise<{ user: IUserDocument; accessToken: string; refreshToken: string; isNew: boolean }> {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    if (!payload?.email) throw new AppError('Invalid Google token', 400);

    let isNew = false;
    let user = await UserModel.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });

    if (!user) {
      isNew = true;
      const username = payload.email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase().slice(0, 28);
      const uniqueUsername = `${username}_${Date.now().toString(36).slice(-4)}`;
      user = await UserModel.create({
        email: payload.email,
        googleId: payload.sub,
        username: uniqueUsername,
        displayName: payload.name || uniqueUsername,
        avatar: payload.picture || `${process.env.DICEBEAR_URL}/identicon/svg?seed=${uniqueUsername}`,
        isEmailVerified: true,
        isVerified: true,
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      user.isEmailVerified = true;
      await user.save();
    }

    const accessToken = signAccessToken({ id: user.id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ id: user.id });
    await cache.set(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60);

    return { user, accessToken, refreshToken, isNew };
  },

  async refreshToken(token: string): Promise<{ accessToken: string }> {
    let decoded: { id: string };
    try {
      const { verifyRefreshToken } = await import('../utils/jwt');
      decoded = verifyRefreshToken(token);
    } catch {
      throw new AppError('Invalid refresh token', 401);
    }

    const stored = await cache.get<string>(`refresh:${decoded.id}`);
    if (stored !== token) throw new AppError('Refresh token revoked', 401);

    const user = await UserModel.findById(decoded.id).select('role email isSuspended');
    if (!user || user.isSuspended) throw new AppError('User not found or suspended', 401);

    const accessToken = signAccessToken({ id: user.id, role: user.role, email: user.email });
    return { accessToken };
  },

  async logout(userId: string): Promise<void> {
    await cache.del(`refresh:${userId}`);
  },

  async verifyEmail(token: string): Promise<void> {
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await UserModel.findOne({
      emailVerificationToken: hashed,
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) throw new AppError('Invalid or expired verification link', 400);
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
  },

  async forgotPassword(email: string): Promise<void> {
    const user = await UserModel.findOne({ email: email.toLowerCase() }).select('email preferredLanguage');
    if (!user) return; // silent — don't reveal if email exists

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await sendPasswordResetEmail(user.email, resetToken, user.preferredLanguage).catch((err) =>
      logger.warn('Password reset email failed', { err })
    );
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await UserModel.findOne({
      passwordResetToken: hashed,
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) throw new AppError('Invalid or expired reset link', 400);
    user.passwordHash = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();
    await cache.del(`refresh:${user.id}`);
  },
};
