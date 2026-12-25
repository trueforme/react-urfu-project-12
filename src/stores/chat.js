import { createStore } from 'zustand/vanilla';

export const createChatStore = () => createStore((set) => ({
  currentChannelId: null,
  selectChannel: (currentChannelId) => set({ currentChannelId }),
}));
