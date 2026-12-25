import { createContext, useEffect, useState } from 'react';
import { useNetwork } from '@mantine/hooks';
import { useErrorNotification } from '../hooks/useErrorNotification.js';

export const SocketContext = createContext(null);

export default function SocketProvider({ socket, children }) {
  const { online } = useNetwork();
  const [status, setStatus] = useState(socket.connected ? 'connected' : 'connecting');

  useEffect(() => {
    const onConnect = () => setStatus('connected');
    const onDisconnect = () => setStatus('disconnected');
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onDisconnect);
    if (socket.connected) onConnect();
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onDisconnect);
    };
  }, [socket]);

  useErrorNotification('notifications.networkError', !online || status === 'disconnected');

  const ready = online && status === 'connected';
  return <SocketContext.Provider value={{ socket, ready }}>{children}</SocketContext.Provider>;
}
