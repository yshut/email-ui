import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { login as apiLogin, register as apiRegister, getMe } from '../api/client';

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<boolean>;
  register: (username: string, domain: string, password: string, displayName?: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const result = await apiLogin(email, password);
          if (result.success && result.token) {
            localStorage.setItem('token', result.token);
            set({
              user: result.user,
              token: result.token,
              isLoading: false,
            });
            return true;
          } else {
            set({ error: result.error || '登录失败', isLoading: false });
            return false;
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : '登录失败';
          set({ error: msg, isLoading: false });
          return false;
        }
      },

      register: async (username, domain, password, displayName) => {
        set({ isLoading: true, error: null });
        try {
          const result = await apiRegister(username, domain, password, displayName);
          if (result.success && result.token) {
            localStorage.setItem('token', result.token);
            const email = `${username}@${domain}`;
            set({
              user: { id: result.user.id, email, username, domain },
              token: result.token,
              isLoading: false,
            });
            return true;
          } else {
            set({ error: result.error || '注册失败', isLoading: false });
            return false;
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : '注册失败';
          set({ error: msg, isLoading: false });
          return false;
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, error: null });
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
          set({ user: null, token: null });
          return;
        }
        try {
          const result = await getMe();
          if (result.success) {
            set({ user: result.user, token });
          } else {
            localStorage.removeItem('token');
            set({ user: null, token: null });
          }
        } catch {
          localStorage.removeItem('token');
          set({ user: null, token: null });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
);
