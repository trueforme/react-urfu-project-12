import {
  Alert, Box, Button, Flex, Group, Paper, ScrollArea, Stack, Text, TextInput, Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useChatQuery } from '../hooks/useChatQuery.js';
import { useChatStore } from '../stores/chat.js';

function MessageForm() {
  const form = useForm({ initialValues: { body: '' } });

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Group align="end">
        <TextInput label="Новое сообщение" flex={1} {...form.getInputProps('body')} />
        <Button type="submit" disabled>Отправить</Button>
      </Group>
    </form>
  );
}

export default function ChatPage() {
  const channels = useChatQuery('channels');
  const messages = useChatQuery('messages');
  const currentChannelId = useChatStore((state) => state.currentChannelId);
  const selectChannel = useChatStore((state) => state.selectChannel);

  if (channels.isError || messages.isError) {
    return (
      <Alert color="red" title="Не удалось загрузить чат">
        <Button onClick={() => {
          if (channels.isError) channels.refetch();
          if (messages.isError) messages.refetch();
        }}>Повторить</Button>
      </Alert>
    );
  }
  if (channels.isPending || messages.isPending) return <Text role="status">Загрузка чата…</Text>;

  const activeChannel = channels.data.find(({ id }) => id === currentChannelId) ?? channels.data[0];
  const visibleMessages = messages.data.filter(({ channelId }) => channelId === activeChannel?.id);

  return (
    <Stack>
      <Title order={1}>Чат</Title>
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
              <ScrollArea.Autosize mah="50vh">
                {visibleMessages.length ? visibleMessages.map(({ id, username, body }) => (
                  <Text key={id}>
                    <Box component="strong">{username}: </Box>{body}
                  </Text>
                )) : <Text c="dimmed">Пока нет сообщений</Text>}
              </ScrollArea.Autosize>
              <MessageForm key={activeChannel.id} />
            </Stack>
          ) : <Text>Нет доступных каналов</Text>}
        </Paper>
      </Flex>
    </Stack>
  );
}
