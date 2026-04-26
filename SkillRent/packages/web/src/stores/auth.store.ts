import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { IUser } from '@skill-rent/shared';
import api from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket.service';

interface AuthState {
  user: IUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: IUser) => void;
  setTokens: (accessToken: string) => void;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: true }),

      setTokens: (accessToken) => {
        localStorage.setItem('accessToken', accessToken);
        set({ accessToken, isAuthenticated: true });
        connectSocket(accessToken);
      },

      register: async (email, password, displayName) => {
        set({ isLoading: true });
        try {
          const base = displayName
            .toLowerCase()
            .replace(/\s+/g, '_')
            .replace(/[^a-z0-9_]/g, '')
            .slice(0, 24);
          const username = (base.length >= 3 ? base : `user_${base}`) +
            Math.floor(100 + Math.random() * 900);
          const { data } = await api.post('/auth/register', { email, password, displayName, username });
          const token: string = data.data?.accessToken ?? data.accessToken;
          localStorage.setItem('accessToken', token);
          set({ user: data.data?.user ?? data.user, accessToken: token, isAuthenticated: true });
          connectSocket(token);
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try { await api.post('/auth/logout'); } catch { /* silent */ }
        localStorage.removeItem('accessToken');
        disconnectSocket();
        set({ user: null, accessToken: null, isAuthenticated: false });
      },

      refreshUser: async () => {
        set({ isLoading: true });
        try {
          const { data } = await api.get('/users/me');
          set({ user: data.data, isAuthenticated: true });
        } catch {
          set({ user: null, accessToken: null, isAuthenticated: false });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    { name: 'auth-storage', partialize: (s) => ({ accessToken: s.accessToken }) }
  )
);
