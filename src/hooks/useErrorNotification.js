import { useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { useTranslation } from 'react-i18next';

export function useErrorNotification(key, active) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!active) return;
    const id = notifications.show({
      id: key,
      color: 'red',
      message: t(key),
      closeButtonProps: { 'aria-label': t('common.close') },
    });
    return () => notifications.hide(id);
  }, [active, key, t]);
}
