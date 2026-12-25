import { createContext, useContext } from 'react';
import { createNotificationsStore } from '@mantine/notifications';
import { useStore } from 'zustand';
import { createAuthStore } from './auth.js';
import { createChatStore } from './chat.js';

export const StoresContext = createContext(null);

export const createStores = () => ({
  auth: createAuthStore(),
  chat: createChatStore(),
  notifications: createNotificationsStore(),
});

export const useStores = () => useContext(StoresContext);
export const useAuthStore = (selector) => useStore(useStores().auth, selector);
export const useChatStore = (selector) => useStore(useStores().chat, selector);
