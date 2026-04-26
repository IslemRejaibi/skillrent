import { useEffect } from 'react';
import { getSocket } from '../services/socket.service';
import { useAuthStore } from '../stores/auth.store';
import { useNotificationStore } from '../stores/notification.store';
import { INotification } from '@skill-rent/shared';

export const useSocket = () => {
  const { accessToken, isAuthenticated } = useAuthStore();
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    const socket = getSocket();

    socket.on('notification_new', (notification: INotification) => {
      addNotification(notification);
    });

    return () => {
      socket.off('notification_new');
    };
  }, [isAuthenticated, accessToken, addNotification]);

  return getSocket();
};
