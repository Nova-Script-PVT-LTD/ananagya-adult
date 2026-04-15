import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,

      setAuth: (user, accessToken) => set({ user, accessToken }),
      clearAuth: () => set({ user: null, accessToken: null }),

      login: async (email, password) => {
        const { data } = await axios.post('/api/auth/login', { email, password });
        set({ user: data.user, accessToken: data.accessToken });
        return data;
      },

      register: async (payload) => {
        const { data } = await axios.post('/api/auth/register', payload);
        set({ user: data.user, accessToken: data.accessToken });
        return data;
      },

      logout: async () => {
        await axios.post('/api/auth/logout');
        set({ user: null, accessToken: null });
      },

      refreshToken: async () => {
        try {
          const { data } = await axios.post('/api/auth/refresh');
          set({ accessToken: data.accessToken });
          return data.accessToken;
        } catch {
          set({ user: null, accessToken: null });
          return null;
        }
      },
    }),
    { name: 'auth-storage', partialize: (s) => ({ user: s.user, accessToken: s.accessToken }) }
  )
);

export default useAuthStore;
