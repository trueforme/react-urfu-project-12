import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNetwork } from '@mantine/hooks';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/auth.js';

export const SocketContext = createContext(null);

async function request(resource, token, { signal, message } = {}) {
  const timeout = AbortSignal.timeout(15000);
  const response = await fetch(`/api/v1/${resource}`, {
    method: message ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(message && { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify(message),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (response.status === 401 && useAuthStore.getState().token === token) {
    useAuthStore.getState().clearSession();
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function appendMessage(messages, message) {
  if (!messages || messages.some(({ id }) => id === message.id)) return messages;
  return [...messages, message];
}

export function useChat() {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const socket = useContext(SocketContext);
  const queryClient = useQueryClient();
  const { online } = useNetwork();
  const [connected, setConnected] = useState(socket.connected);
  const ready = online && connected;
  const incoming = useRef(null);

  const receiveMessage = useCallback((message) => {
    incoming.current?.push(message);
    queryClient.setQueryData(['chat', username, 'messages'], (data) => appendMessage(data, message));
  }, [queryClient, username]);

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => {
      setConnected(false);
      queryClient.cancelQueries({ queryKey: ['chat', username] });
    };
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('newMessage', receiveMessage);
    setConnected(socket.connected);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('newMessage', receiveMessage);
    };
  }, [socket, username, queryClient, receiveMessage]);

  const channels = useQuery({
    queryKey: ['chat', username, 'channels'],
    enabled: ready,
    queryFn: ({ signal }) => request('channels', token, { signal }),
    retry: false,
  });

  const messages = useQuery({
    queryKey: ['chat', username, 'messages'],
    enabled: ready,
    queryFn: async ({ signal }) => {
      const buffer = [];
      incoming.current = buffer;
      try {
        const history = await request('messages', token, { signal });
        return buffer.reduce(appendMessage, history);
      } finally {
        if (incoming.current === buffer) incoming.current = null;
      }
    },
    retry: false,
  });

  const sendMessage = async (channelId, body) => {
    const message = await request('messages', token, { message: { channelId, body, username } });
    receiveMessage(message);
  };

  return { channels, messages, sendMessage, ready };
}
