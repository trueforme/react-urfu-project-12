import { Anchor, Box, Button, Container, Group, Text } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.js';
import { useChatStore } from '../stores/chat.js';

export default function Header() {
  const { t } = useTranslation();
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
            {t('common.brand')}
          </Anchor>
          {token && (
            <Group wrap="nowrap" miw={0}>
              <Text truncate visibleFrom="xs">{username}</Text>
              <Button variant="light" onClick={handleLogout}>{t('auth.logout')}</Button>
            </Group>
          )}
        </Group>
      </Container>
    </Box>
  );
}
