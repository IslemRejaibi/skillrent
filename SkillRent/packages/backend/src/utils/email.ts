/**
 * Email Utility (Nodemailer)
 * Low-level email sender used by auth flows (verification, password reset).
 */
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  if (!process.env.SMTP_USER) {
    console.log(`[Email Mock] To: ${options.to}, Subject: ${options.subject}`);
    return;
  }
  await transporter.sendMail({
    from: `${process.env.EMAIL_FROM_NAME || 'Skill Rent'} <${process.env.EMAIL_FROM || 'noreply@skillrent.app'}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text || options.subject,
  });
};

export const sendVerificationEmail = async (to: string, token: string, lang = 'en'): Promise<void> => {
  const url = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  const subjects: Record<string, string> = { en: 'Verify your email', fr: 'Vérifiez votre email', ar: 'تحقق من بريدك الإلكتروني' };
  await sendEmail({
    to,
    subject: subjects[lang] || subjects.en,
    html: `<p>Click <a href="${url}">here</a> to verify your email. Link expires in 24h.</p>`,
  });
};

export const sendPasswordResetEmail = async (to: string, token: string, lang = 'en'): Promise<void> => {
  const url = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  const subjects: Record<string, string> = { en: 'Reset your password', fr: 'Réinitialisez votre mot de passe', ar: 'إعادة تعيين كلمة المرور' };
  await sendEmail({
    to,
    subject: subjects[lang] || subjects.en,
    html: `<p>Click <a href="${url}">here</a> to reset your password. Link expires in 1h.</p>`,
  });
};
