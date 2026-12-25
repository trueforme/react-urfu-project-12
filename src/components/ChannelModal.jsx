import { useRef } from 'react';
import { Alert, Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { hasLength, useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import { Trans, useTranslation } from 'react-i18next';
import { channelNameLength, isChannelNameTaken } from '../channelNames.js';
import { cleanText } from '../profanity.js';
import { useStores } from '../stores/index.js';
import { useErrorNotification } from '../hooks/useErrorNotification.js';

export default function ChannelModal({ action, channel, channels, changeChannel, ready, onClose }) {
  const { t } = useTranslation();
  const { notifications: store } = useStores();
  const checkLength = hasLength(channelNameLength, t('validation.length', channelNameLength));
  const duplicateError = t('channels.duplicate');
  const removing = action === 'remove';
  const input = useRef(null);
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: {
      name: (value) => {
        if (removing) return null;
        const duplicate = isChannelNameTaken(channels, cleanText(value), channel?.id);
        return checkLength(value) || (duplicate ? duplicateError : null);
      },
    },
  });

  const mutation = useMutation({
    mutationFn: changeChannel,
    networkMode: 'always',
    onSuccess: () => {
      notifications.show({
        color: 'green',
        role: 'status',
        message: t(`notifications.channel.${action}`),
        closeButtonProps: { 'aria-label': t('common.close') },
      }, store);
    },
    onError: (error) => {
      if (error.status === 409) form.setFieldError('name', duplicateError);
      input.current?.focus();
    },
  });
  const pending = mutation.isPending;
  const failed = mutation.isError && mutation.error.status !== 409;
  useErrorNotification(ready && failed);
  const handleSubmit = ({ name }) => {
    if (!ready || pending) return;
    mutation.mutate({ action, channelId: channel?.id, name: name.trim() }, { onSuccess: onClose });
  };

  return (
    <Modal
      opened
      centered
      title={t(`channels.modal.${action}`)}
      onClose={onClose}
      closeOnClickOutside={!pending}
      closeOnEscape={!pending}
      closeButtonProps={{ 'aria-label': t('common.close'), disabled: pending }}
    >
      <form onSubmit={form.onSubmit(handleSubmit, () => input.current?.focus())}>
        <Stack>
          {removing ? (
            <Text style={{ overflowWrap: 'anywhere' }}>
              <Trans
                i18nKey="channels.confirmRemoval"
                values={{ channel: t('channels.label', { name: channel.name }) }}
              />
            </Text>
          ) : (
            <TextInput
              ref={input}
              label={t('channels.name')}
              name="name"
              autoComplete="off"
              data-autofocus
              readOnly={pending}
              {...form.getInputProps('name')}
              onFocus={(event) => event.target.select()}
            />
          )}
          {!ready && <Alert color="yellow">{t('common.reconnecting')}</Alert>}
          {failed && (
            <Alert color="red" role="alert">{t('channels.changeFailed')}</Alert>
          )}
          <Group justify="flex-end">
            <Button type="button" variant="default" disabled={pending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              color={removing ? 'red' : 'blue'}
              data-autofocus={removing || undefined}
              disabled={!ready}
              loading={pending}
            >
              {t(removing ? 'channels.remove' : 'common.send')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
