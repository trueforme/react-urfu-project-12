import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(persist(
  (set) => ({
    username: null,
    token: null,
    setSession: ({ username, token }) => set({ username, token }),
  }),
  {
    name: 'chat-auth',
    partialize: ({ username, token }) => ({ username, token }),
  },
));
