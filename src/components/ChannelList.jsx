import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Button, Group, Menu, Paper, Stack, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useChatStore } from '../stores/chat.js';
import ChannelModal from './ChannelModal.jsx';

export default function ChannelList({ channels, activeId, changeChannel, ready }) {
  const { t } = useTranslation();
  const selectChannel = useChatStore((state) => state.selectChannel);
  const [dialog, setDialog] = useState(null);
  const target = channels.find(({ id }) => id === dialog?.channelId);
  const activeButton = useRef(null);

  useEffect(() => {
    activeButton.current?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  useEffect(() => {
    if (dialog?.channelId && !target) setDialog(null);
  }, [dialog, target]);

  return (
    <Paper component="nav" aria-label={t('channels.title')} withBorder p="md" w={{ sm: 250 }} miw={0}>
      <Group justify="space-between" mb="sm">
        <Title order={2}>{t('channels.title')}</Title>
        <ActionIcon
          size="lg"
          variant="light"
          aria-label={t('channels.modal.create')}
          title={t('channels.modal.create')}
          disabled={!ready}
          onClick={() => setDialog({ action: 'create' })}
        >
          <Text component="span" size="xl">{t('channels.addIcon')}</Text>
        </ActionIcon>
      </Group>
      <Stack gap={4} mah={{ base: '25vh', sm: '60vh' }} style={{ overflowY: 'auto' }}>
        {channels.map(({ id, name, removable }) => (
          <Group key={id} gap={4} wrap="nowrap">
            <Button
              ref={id === activeId ? activeButton : null}
              flex={1}
              miw={0}
              px="xs"
              justify="start"
              title={t('channels.label', { name })}
              aria-pressed={id === activeId}
              variant={id === activeId ? 'filled' : 'subtle'}
              onClick={() => selectChannel(id)}
            >
              <Text component="span" inherit truncate>{t('channels.label', { name })}</Text>
            </Button>
            {removable && (
              <Menu position="bottom-end" width={180}>
                <Menu.Target>
                  <ActionIcon
                    size="lg"
                    variant="subtle"
                    aria-label={t('channels.manageNamed', { name })}
                    title={t('channels.manage')}
                    disabled={!ready}
                  >
                    {t('channels.menuIcon')}
                  </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item onClick={() => setDialog({ action: 'rename', channelId: id })}>
                    {t('channels.rename')}
                  </Menu.Item>
                  <Menu.Item color="red" onClick={() => setDialog({ action: 'remove', channelId: id })}>
                    {t('channels.remove')}
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            )}
          </Group>
        ))}
      </Stack>
      {dialog && (dialog.action === 'create' || target?.removable) && (
        <ChannelModal
          action={dialog.action}
          channel={target}
          channels={channels}
          changeChannel={changeChannel}
          ready={ready}
          onClose={() => setDialog(null)}
        />
      )}
    </Paper>
  );
}
