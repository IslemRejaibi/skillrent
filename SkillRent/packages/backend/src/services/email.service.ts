/**
 * Email Service (Nodemailer)
 * Transactional emails: verification, password reset, digests, receipts.
 */
import nodemailer from 'nodemailer';
import { logger } from '../config/logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

const FROM = process.env.EMAIL_FROM || 'noreply@skillrent.app';

async function send(to: string, subject: string, html: string): Promise<boolean> {
  try {
    if (!process.env.SMTP_USER) {
      logger.info(`[Email Mock] To: ${to}, Subject: ${subject}`);
      return true;
    }
    await transporter.sendMail({ from: FROM, to, subject, html });
    return true;
  } catch (err) {
    logger.error('Email send failed', { err, to, subject });
    return false;
  }
}

export async function sendVerificationEmail(to: string, token: string): Promise<boolean> {
  const url = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  return send(to, 'Verify your Skill Rent account', `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px">
      <h2 style="color:#1A1730;margin:0 0 16px">Welcome to Skill Rent</h2>
      <p style="color:#6B6890;line-height:1.6">Click below to verify your email address:</p>
      <a href="${url}" style="display:inline-block;padding:12px 24px;background:#6C3BFF;color:white;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Verify Email</a>
      <p style="color:#A09EC0;font-size:13px;margin-top:24px">This link expires in 24 hours.</p>
    </div>
  `);
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<boolean> {
  const url = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  return send(to, 'Reset your Skill Rent password', `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px">
      <h2 style="color:#1A1730;margin:0 0 16px">Password Reset</h2>
      <p style="color:#6B6890;line-height:1.6">Click below to reset your password:</p>
      <a href="${url}" style="display:inline-block;padding:12px 24px;background:#6C3BFF;color:white;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Reset Password</a>
      <p style="color:#A09EC0;font-size:13px;margin-top:24px">This link expires in 1 hour.</p>
    </div>
  `);
}

export async function sendMissionNotification(to: string, missionTitle: string, message: string): Promise<boolean> {
  return send(to, `Skill Rent: ${missionTitle}`, `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px">
      <h2 style="color:#1A1730;margin:0 0 16px">${missionTitle}</h2>
      <p style="color:#6B6890;line-height:1.6">${message}</p>
    </div>
  `);
}

export async function sendWeeklyDigest(to: string, stats: { missions: number; earnings: number; rank: string }): Promise<boolean> {
  return send(to, 'Your Skill Rent Weekly Wrapped', `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px">
      <h2 style="color:#1A1730;margin:0 0 16px">Your Week in Review</h2>
      <div style="background:#F8F7FF;border-radius:12px;padding:24px;margin:16px 0">
        <p style="color:#6B6890;margin:0 0 8px">Missions completed: <strong style="color:#1A1730">${stats.missions}</strong></p>
        <p style="color:#6B6890;margin:0 0 8px">Earnings: <strong style="color:#00C896">€${stats.earnings}</strong></p>
        <p style="color:#6B6890;margin:0">League rank: <strong style="color:#6C3BFF">${stats.rank}</strong></p>
      </div>
    </div>
  `);
}
