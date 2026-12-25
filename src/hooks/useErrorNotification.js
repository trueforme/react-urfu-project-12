import { useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';
import { useStores } from '../stores/index.js';

export function useErrorNotification(active) {
  const { t } = useTranslation();
  const { notifications: store } = useStores();

  useEffect(() => {
    if (!active) return;
    const id = notifications.show({
      id: 'connection-error',
      color: 'red',
      message: t('notifications.networkError'),
      closeButtonProps: { 'aria-label': t('common.close') },
    }, store);
    return () => notifications.hide(id, store);
  }, [active, store, t]);
}
