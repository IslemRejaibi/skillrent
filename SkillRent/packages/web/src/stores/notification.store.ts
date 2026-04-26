import { create } from 'zustand';
import { INotification } from '@skill-rent/shared';

interface NotificationState {
  notifications: INotification[];
  unreadCount: number;
  addNotification: (n: INotification) => void;
  markAllRead: () => void;
  setNotifications: (notifications: INotification[], unreadCount: number) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (n) =>
    set((s) => ({ notifications: [n, ...s.notifications.slice(0, 49)], unreadCount: s.unreadCount + 1 })),
  markAllRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, isRead: true })), unreadCount: 0 })),
  setNotifications: (notifications, unreadCount) => set({ notifications, unreadCount }),
}));
