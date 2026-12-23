import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/auth.js';

export function useChatQuery(resource) {
  const token = useAuthStore((state) => state.token);
  const username = useAuthStore((state) => state.username);

  return useQuery({
    queryKey: ['chat', username, resource],
    enabled: Boolean(token),
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/v1/${resource}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      if (response.status === 401 && useAuthStore.getState().token === token) {
        useAuthStore.getState().clearSession();
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    retry: false,
  });
}
