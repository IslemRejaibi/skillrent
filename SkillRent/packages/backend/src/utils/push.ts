import admin from 'firebase-admin';
import webPush from 'web-push';
import { UserModel } from '../models/User.model';
import { logger } from '../config/logger';

const hasFirebaseConfig =
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_PRIVATE_KEY &&
  !process.env.FIREBASE_PRIVATE_KEY.includes('PLACEHOLDER') &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  !process.env.FIREBASE_CLIENT_EMAIL.includes('your-project');

if (hasFirebaseConfig && !admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      }),
    });
  } catch (err) {
    logger.warn('Firebase Admin init skipped (invalid credentials)', { err });
  }
} else if (!hasFirebaseConfig) {
  logger.warn('Firebase Admin not initialized — FIREBASE_* env vars not set. Push notifications disabled.');
}

const hasVapidConfig =
  process.env.VAPID_PUBLIC_KEY &&
  process.env.VAPID_PRIVATE_KEY &&
  !process.env.VAPID_PUBLIC_KEY.includes('your-vapid') &&
  process.env.VAPID_PUBLIC_KEY.length > 20;

if (hasVapidConfig) {
  webPush.setVapidDetails(
    process.env.VAPID_EMAIL || 'mailto:admin@skillrent.app',
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
} else {
  logger.warn('Web Push not initialized — VAPID keys not set. Browser push notifications disabled.');
}

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

export const sendPushToUser = async (userId: string, payload: PushPayload): Promise<void> => {
  const user = await UserModel.findById(userId).select('fcmToken webPushSubscription notificationPreferences');
  if (!user) return;

  if (user.fcmToken) {
    try {
      await admin.messaging().send({
        token: user.fcmToken,
        notification: { title: payload.title, body: payload.body, imageUrl: payload.imageUrl },
        data: payload.data,
        android: { priority: 'high' },
        apns: { payload: { aps: { sound: 'default' } } },
      });
    } catch (err) {
      logger.warn('FCM send failed', { userId, err });
    }
  }

  if (user.webPushSubscription) {
    try {
      await webPush.sendNotification(
        user.webPushSubscription as webPush.PushSubscription,
        JSON.stringify({ title: payload.title, body: payload.body, data: payload.data, icon: '/favicon.svg' })
      );
    } catch (err) {
      logger.warn('Web push failed', { userId, err });
    }
  }
};

export const sendPushToMany = async (userIds: string[], payload: PushPayload): Promise<void> => {
  await Promise.allSettled(userIds.map((id) => sendPushToUser(id, payload)));
};
