import { useLayoutEffect, useRef } from 'react';
import {
  Alert, Box, Button, Flex, Group, Paper, ScrollArea, Stack, Text, TextInput, Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useTranslation } from 'react-i18next';
import ChannelList from '../components/ChannelList.jsx';
import { useChat } from '../hooks/useChat.js';
import { useErrorNotification } from '../hooks/useErrorNotification.js';
import { useChatStore } from '../stores/chat.js';

function MessageForm({ channelId, sendMessage, ready }) {
  const { t } = useTranslation();
  const form = useForm({ initialValues: { body: '' } });
  const input = useRef(null);

  const handleSubmit = async ({ body }) => {
    if (!ready || form.submitting || !body.trim()) return;
    try {
      await sendMessage(channelId, body.trim());
      form.reset();
    } catch {
      form.setFieldError('body', t('chat.sendFailed'));
    }
    input.current?.focus();
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Group align="end" wrap="nowrap">
        <TextInput
          ref={input}
          autoFocus
          label={t('chat.newMessage')}
          autoComplete="off"
          flex={1}
          miw={0}
          readOnly={form.submitting}
          {...form.getInputProps('body')}
        />
        <Button type="submit" loading={form.submitting} disabled={!ready || !form.values.body.trim()}>
          {t('common.send')}
        </Button>
      </Group>
    </form>
  );
}

function MessageList({ messages }) {
  const { t } = useTranslation();
  const viewport = useRef(null);
  const lastMessageId = messages.at(-1)?.id;

  useLayoutEffect(() => {
    viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [lastMessageId]);

  return (
    <ScrollArea.Autosize mah="50vh" viewportRef={viewport} scrollbars="y" role="log">
      {messages.length ? messages.map(({ id, username, body }) => (
        <Text key={id} style={{ overflowWrap: 'anywhere' }}>
          <Box component="strong">{t('chat.author', { username })}</Box>{body}
        </Text>
      )) : <Text c="dimmed">{t('chat.empty')}</Text>}
    </ScrollArea.Autosize>
  );
}

export default function ChatPage() {
  const { t } = useTranslation();
  const { channels, messages, sendMessage, changeChannel, ready } = useChat();
  const currentChannelId = useChatStore((state) => state.currentChannelId);
  const loadFailed = channels.isError || messages.isError;
  useErrorNotification('chat.loadFailed', ready && loadFailed);

  const status = !ready ? (
    <Alert color="yellow" role="status">{t('common.reconnecting')}</Alert>
  ) : loadFailed && (
    <Alert color="red" title={t('chat.loadFailed')}>
      <Button onClick={() => {
        if (channels.isError) channels.refetch();
        if (messages.isError) messages.refetch();
      }}>{t('common.retry')}</Button>
    </Alert>
  );

  if (!channels.data || !messages.data) {
    return status || <Text role="status">{t('chat.loading')}</Text>;
  }

  const activeChannel = channels.data.find(({ id }) => id === currentChannelId)
    ?? channels.data.find(({ name }) => name === 'general')
    ?? channels.data[0];
  const visibleMessages = messages.data.filter(({ channelId }) => channelId === activeChannel?.id);

  return (
    <Stack>
      <Title order={1}>{t('chat.title')}</Title>
      {status}
      <Flex gap="md" direction={{ base: 'column', sm: 'row' }}>
        <ChannelList
          channels={channels.data}
          activeId={activeChannel?.id}
          changeChannel={changeChannel}
          ready={ready}
        />
        <Paper component="section" withBorder p="md" flex={1} miw={0}>
          {activeChannel ? (
            <Stack>
              <Title order={2} style={{ overflowWrap: 'anywhere' }}>
                {t('channels.label', { name: activeChannel.name })}
              </Title>
              <MessageList messages={visibleMessages} />
              <MessageForm
                key={activeChannel.id}
                channelId={activeChannel.id}
                sendMessage={sendMessage}
                ready={ready}
              />
            </Stack>
          ) : <Text>{t('channels.empty')}</Text>}
        </Paper>
      </Flex>
    </Stack>
  );
}
