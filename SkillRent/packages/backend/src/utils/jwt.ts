import jwt, { SignOptions } from 'jsonwebtoken';

export const signAccessToken = (payload: { id: string; role: string; email: string }): string =>
  jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  } as SignOptions);

export const signRefreshToken = (payload: { id: string }): string =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '30d',
  } as SignOptions);

export const verifyRefreshToken = (token: string): { id: string } =>
  jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { id: string };

export const setRefreshTokenCookie = (res: import('express').Response, token: string): void => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    path: '/api/v1/auth/refresh',
  });
};

export const clearRefreshTokenCookie = (res: import('express').Response): void => {
  res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
};
