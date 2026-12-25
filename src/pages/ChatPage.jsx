import { useLayoutEffect, useRef } from 'react';
import {
  Alert, Box, Button, Flex, Group, Paper, ScrollArea, Stack, Text, TextInput, Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useChat } from '../hooks/useChat.js';
import { useChatStore } from '../stores/chat.js';

function MessageForm({ channelId, sendMessage, ready }) {
  const form = useForm({ initialValues: { body: '' } });
  const input = useRef(null);

  const handleSubmit = async ({ body }) => {
    if (!ready || form.submitting || !body.trim()) return;
    try {
      await sendMessage(channelId, body.trim());
      form.reset();
    } catch {
      form.setFieldError('body', 'Не удалось подтвердить отправку. Проверьте чат и попробуйте ещё раз.');
    }
    input.current?.focus();
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Group align="end" wrap="nowrap">
        <TextInput
          ref={input}
          label="Новое сообщение"
          autoComplete="off"
          flex={1}
          miw={0}
          readOnly={form.submitting}
          {...form.getInputProps('body')}
        />
        <Button type="submit" loading={form.submitting} disabled={!ready || !form.values.body.trim()}>
          Отправить
        </Button>
      </Group>
    </form>
  );
}

function MessageList({ messages }) {
  const viewport = useRef(null);
  const lastMessageId = messages.at(-1)?.id;

  useLayoutEffect(() => {
    viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [lastMessageId]);

  return (
    <ScrollArea.Autosize mah="50vh" viewportRef={viewport} scrollbars="y" role="log">
      {messages.length ? messages.map(({ id, username, body }) => (
        <Text key={id} style={{ overflowWrap: 'anywhere' }}>
          <Box component="strong">{username}: </Box>{body}
        </Text>
      )) : <Text c="dimmed">Пока нет сообщений</Text>}
    </ScrollArea.Autosize>
  );
}

export default function ChatPage() {
  const { channels, messages, sendMessage, ready } = useChat();
  const currentChannelId = useChatStore((state) => state.currentChannelId);
  const selectChannel = useChatStore((state) => state.selectChannel);

  const status = !ready ? (
    <Alert color="yellow" role="status">Нет связи с сервером. Подключаемся…</Alert>
  ) : (channels.isError || messages.isError) && (
    <Alert color="red" title="Не удалось загрузить чат">
      <Button onClick={() => {
        if (channels.isError) channels.refetch();
        if (messages.isError) messages.refetch();
      }}>Повторить</Button>
    </Alert>
  );

  if (!channels.data || !messages.data) {
    return status || <Text role="status">Загрузка чата…</Text>;
  }

  const activeChannel = channels.data.find(({ id }) => id === currentChannelId)
    ?? channels.data.find(({ name }) => name === 'general')
    ?? channels.data[0];
  const visibleMessages = messages.data.filter(({ channelId }) => channelId === activeChannel?.id);

  return (
    <Stack>
      <Title order={1}>Чат</Title>
      {status}
      <Flex gap="md" direction={{ base: 'column', sm: 'row' }}>
        <Paper component="nav" aria-label="Каналы" withBorder p="md" w={{ sm: 220 }}>
          <Stack gap="xs">
            <Title order={2}>Каналы</Title>
            {channels.data.map(({ id, name }) => (
              <Button key={id} onClick={() => selectChannel(id)}
                aria-pressed={id === activeChannel?.id}
                variant={id === activeChannel?.id ? 'filled' : 'subtle'}>
                # {name}
              </Button>
            ))}
          </Stack>
        </Paper>
        <Paper component="section" withBorder p="md" flex={1} miw={0}>
          {activeChannel ? (
            <Stack>
              <Title order={2}># {activeChannel.name}</Title>
              <MessageList messages={visibleMessages} />
              <MessageForm
                key={activeChannel.id}
                channelId={activeChannel.id}
                sendMessage={sendMessage}
                ready={ready}
              />
            </Stack>
          ) : <Text>Нет доступных каналов</Text>}
        </Paper>
      </Flex>
    </Stack>
  );
}
