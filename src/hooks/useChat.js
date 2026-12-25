import { useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SocketContext } from '../components/SocketProvider.jsx';
import { cleanText } from '../profanity.js';
import { useAuthStore } from '../stores/auth.js';
import { useChatStore } from '../stores/chat.js';

async function request(resource, token, { method = 'GET', signal, data } = {}) {
  const timeout = AbortSignal.timeout(15000);
  const response = await fetch(`/api/v1/${resource}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(data && { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify(data),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (response.status === 401 && useAuthStore.getState().token === token) {
    useAuthStore.getState().clearSession();
  }
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function appendItem(items, item) {
  return items.some(({ id }) => id === item.id) ? items : [...items, item];
}

function useChatQuery(resource, ready) {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const queryClient = useQueryClient();
  const incoming = useRef(null);

  const update = useCallback((apply) => {
    incoming.current?.push(apply);
    queryClient.setQueryData(['chat', username, resource], (items) => items && apply(items));
  }, [queryClient, username, resource]);

  const query = useQuery({
    queryKey: ['chat', username, resource],
    enabled: ready,
    queryFn: async ({ signal }) => {
      const buffer = [];
      incoming.current = buffer;
      try {
        const items = await request(resource, token, { signal });
        return buffer.reduce((result, apply) => apply(result), items);
      } finally {
        if (incoming.current === buffer) incoming.current = null;
      }
    },
    retry: false,
  });

  return [query, update];
}

export function useChat() {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);
  const { socket, ready } = useContext(SocketContext);
  const queryClient = useQueryClient();
  const [channels, updateChannels] = useChatQuery('channels', ready);
  const [messages, updateMessages] = useChatQuery('messages', ready);

  const events = useMemo(() => ({
    newMessage: (message) => updateMessages((items) => appendItem(items, message)),
    newChannel: (channel) => updateChannels((items) => appendItem(items, channel)),
    renameChannel: (channel) => updateChannels((items) => items.map((item) => (
      item.id === channel.id ? channel : item
    ))),
    removeChannel: ({ id }) => {
      updateChannels((items) => items.filter((item) => item.id !== id));
      updateMessages((items) => items.filter((item) => item.channelId !== id));
      const { currentChannelId, selectChannel } = useChatStore.getState();
      if (currentChannelId === id) selectChannel(null);
    },
  }), [updateChannels, updateMessages]);

  useEffect(() => {
    if (!ready) queryClient.cancelQueries({ queryKey: ['chat', username] });
  }, [ready, username, queryClient]);

  useEffect(() => {
    Object.entries(events).forEach(([event, handler]) => socket.on(event, handler));
    return () => {
      Object.entries(events).forEach(([event, handler]) => socket.off(event, handler));
    };
  }, [socket, events]);

  const sendMessage = async (channelId, body) => {
    const message = await request('messages', token, {
      method: 'POST', data: { channelId, body: cleanText(body), username },
    });
    events.newMessage(message);
  };

  const changeChannel = async ({ action, channelId, name }) => {
    const resource = action === 'create' ? 'channels' : `channels/${channelId}`;
    if (action === 'remove') {
      const removed = await request(resource, token, { method: 'DELETE' });
      events.removeChannel(removed);
      return;
    }

    const channel = await request(resource, token, {
      method: action === 'create' ? 'POST' : 'PATCH',
      data: { name: cleanText(name) },
    });
    const queryKey = ['chat', username, 'channels'];
    const cached = queryClient.getQueryData(queryKey)?.find(({ id }) => id === channel.id);
    if (cached?.name !== channel.name) {
      queryClient.invalidateQueries({ queryKey });
    }
    if (action === 'create') useChatStore.getState().selectChannel(channel.id);
  };

  return { channels, messages, sendMessage, changeChannel, ready };
}
