export async function initMonitoring() {
  const dsn = import.meta.env.VITE_SENTRY_DSN?.trim();
  if (!dsn) return;

  const { init, reactErrorHandler } = await import('@sentry/react');
  init({
    dsn,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    maxBreadcrumbs: 0,
    beforeSend(event) {
      delete event.request;
      delete event.user;
      delete event.extra;
      return event;
    },
  });

  return {
    onUncaughtError: reactErrorHandler(),
    onCaughtError: reactErrorHandler(),
    onRecoverableError: reactErrorHandler(),
  };
}
