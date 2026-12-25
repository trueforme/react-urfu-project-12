import { useEffect, useRef } from 'react';
import { ActionIcon, Button, Group, Menu, Paper, ScrollArea, Stack, Text, Title, VisuallyHidden } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useChatStore } from '../stores/index.js';

export default function ChannelList({ channels, activeId, onOpen, ready }) {
  const { t } = useTranslation();
  const selectChannel = useChatStore((state) => state.selectChannel);
  const activeButton = useRef(null);

  useEffect(() => {
    activeButton.current?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  return (
    <Paper component="nav" aria-label={t('channels.title')} withBorder p="md" w={{ sm: 250 }} miw={0}>
      <Group justify="space-between" mb="sm">
        <Title order={2}>{t('channels.title')}</Title>
        <ActionIcon
          size="lg"
          variant="light"
          title={t('channels.modal.create')}
          disabled={!ready}
          onClick={() => onOpen({ action: 'create' })}
        >
          <Text component="span" size="xl">{t('channels.addIcon')}</Text>
        </ActionIcon>
      </Group>
      <ScrollArea.Autosize mah={{ base: '25vh', sm: '60vh' }} scrollbars="y">
        <Stack gap={4} w={0} miw="100%">
          {channels.map(({ id, name, removable }) => (
            <Group key={id} gap={4} wrap="nowrap">
              <Button
                ref={id === activeId ? activeButton : null}
                flex={1}
                miw={0}
                px="xs"
                justify="start"
                leftSection={t('channels.prefix')}
                aria-label={t('channels.label', { name })}
                title={t('channels.label', { name })}
                aria-pressed={id === activeId}
                variant={id === activeId ? 'filled' : 'subtle'}
                onClick={() => selectChannel(id)}
              >
                <Text component="span" inherit truncate>{name}</Text>
              </Button>
              {removable && (
                <Menu position="bottom-end" width={180}>
                  <Menu.Target>
                    <ActionIcon
                      size="lg"
                      variant="subtle"
                      title={t('channels.manageNamed', { name })}
                      disabled={!ready}
                    >
                      <VisuallyHidden>{t('channels.manage')}</VisuallyHidden>
                      <span aria-hidden="true">{t('channels.menuIcon')}</span>
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item onClick={() => onOpen({ action: 'rename', channelId: id })}>
                      {t('channels.rename')}
                    </Menu.Item>
                    <Menu.Item color="red" onClick={() => onOpen({ action: 'remove', channelId: id })}>
                      {t('channels.remove')}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}
            </Group>
          ))}
        </Stack>
      </ScrollArea.Autosize>
    </Paper>
  );
}
