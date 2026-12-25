import { Anchor, Box, Button, Container, Group, Text } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.js';
import { useChatStore } from '../stores/chat.js';

export default function Header() {
  const { username, token, clearSession } = useAuthStore();
  const selectChannel = useChatStore((state) => state.selectChannel);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    selectChannel(null);
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <Box component="header" style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}>
      <Container py="sm">
        <Group wrap="nowrap" justify="space-between">
          <Anchor component={Link} to="/" size="xl" fw={700} style={{ flexShrink: 0 }}>
            Hexlet Chat
          </Anchor>
          {token && (
            <Group wrap="nowrap" miw={0}>
              <Text truncate visibleFrom="xs">{username}</Text>
              <Button variant="light" onClick={handleLogout}>Выйти</Button>
            </Group>
          )}
        </Group>
      </Container>
    </Box>
  );
}
