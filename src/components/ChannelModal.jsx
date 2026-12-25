import { useRef } from 'react';
import { Alert, Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { hasLength, useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { channelNameLength, isChannelNameTaken } from '../channelNames.js';

const titles = {
  create: 'Добавить канал',
  rename: 'Переименовать канал',
  remove: 'Удалить канал',
};

const checkLength = hasLength(channelNameLength, 'От 3 до 20 символов');
const duplicateError = 'Канал с таким именем уже существует';

export default function ChannelModal({ action, channel, channels, changeChannel, ready, onClose }) {
  const removing = action === 'remove';
  const input = useRef(null);
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        if (removing) return null;
        const duplicate = isChannelNameTaken(channels, value, channel?.id);
        return checkLength(value) || (duplicate ? duplicateError : null);
      },
    },
  });

  const mutation = useMutation({
    mutationFn: changeChannel,
    networkMode: 'always',
    onError: (error) => {
      if (error.status === 409) form.setFieldError('name', duplicateError);
      input.current?.focus();
    },
  });
  const pending = mutation.isPending;
  const handleSubmit = ({ name }) => {
    if (!ready || pending) return;
    mutation.mutate({ action, channelId: channel?.id, name: name.trim() }, { onSuccess: onClose });
  };

  return (
    <Modal
      opened
      centered
      title={titles[action]}
      onClose={onClose}
      closeOnClickOutside={!pending}
      closeOnEscape={!pending}
      closeButtonProps={{ 'aria-label': 'Закрыть', disabled: pending }}
    >
      <form onSubmit={form.onSubmit(handleSubmit, () => input.current?.focus())}>
        <Stack>
          {removing ? (
            <Text style={{ overflowWrap: 'anywhere' }}>
              Удалить канал <strong># {channel.name}</strong> и все его сообщения?
            </Text>
          ) : (
            <TextInput
              ref={input}
              label="Имя канала"
              name="name"
              autoComplete="off"
              data-autofocus
              readOnly={pending}
              {...form.getInputProps('name')}
              onFocus={(event) => event.target.select()}
            />
          )}
          {!ready && <Alert color="yellow">Нет связи с сервером. Подключаемся…</Alert>}
          {mutation.isError && mutation.error.status !== 409 && (
            <Alert color="red" role="alert">Не удалось выполнить действие. Попробуйте ещё раз.</Alert>
          )}
          <Group justify="flex-end">
            <Button type="button" variant="default" disabled={pending} onClick={onClose}>
              Отменить
            </Button>
            <Button
              type="submit"
              color={removing ? 'red' : 'blue'}
              data-autofocus={removing || undefined}
              disabled={!ready}
              loading={pending}
            >
              {removing ? 'Удалить' : 'Отправить'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
