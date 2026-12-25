import { createStore } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';

export const createAuthStore = () => createStore(persist(
  (set) => ({
    username: null,
    token: null,
    setSession: ({ username, token }) => set({ username, token }),
    clearSession: () => set({ username: null, token: null }),
  }),
  {
    name: 'chat-auth',
    partialize: ({ username, token }) => ({ username, token }),
  },
));
