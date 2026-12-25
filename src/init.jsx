import { lazy, Suspense } from 'react';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next, useTranslation } from 'react-i18next';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Anchor, Container, MantineProvider, Text, Title } from '@mantine/core';
import { Notifications, notifications } from '@mantine/notifications';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import Header from './components/Header.jsx';
import SocketProvider from './components/SocketProvider.jsx';
import { createStores, StoresContext, useAuthStore } from './stores/index.js';
import i18nOptions from './locales/index.js';

const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const ChatPage = lazy(() => import('./pages/ChatPage.jsx'));

function App() {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  return (
    <>
      <title>{t('chat.title')}</title>
      <Header />
      <Container component="main" py="xl">
        <Suspense fallback={<Text component="output">{t('common.loading')}</Text>}>
          <Routes>
            <Route path="/" element={token ? <ChatPage /> : <Navigate to="/login" replace />} />
            <Route path="/login" element={<AuthPage key="login" />} />
            <Route path="/signup" element={<AuthPage key="signup" signup />} />
            <Route path="*" element={(
              <>
                <Title order={1}>{t('notFound.title')}</Title>
                <Anchor component={Link} to="/">{t('notFound.home')}</Anchor>
              </>
            )} />
          </Routes>
        </Suspense>
      </Container>
    </>
  );
}

export default async function init(socket) {
  const i18n = createInstance();
  await i18n.use(initReactI18next).init(i18nOptions);
  const queryClient = new QueryClient();
  const stores = createStores();
  stores.auth.subscribe(({ token }, previous) => {
    if (previous.token && !token) {
      stores.chat.getState().selectChannel(null);
      queryClient.clear();
      notifications.clean(stores.notifications);
    }
  });

  return (
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <StoresContext.Provider value={stores}>
          <Notifications store={stores.notifications} limit={3} containerWidth={340} />
          <SocketProvider socket={socket}>
            <BrowserRouter>
              <QueryClientProvider client={queryClient}>
                <App />
              </QueryClientProvider>
            </BrowserRouter>
          </SocketProvider>
        </StoresContext.Provider>
      </MantineProvider>
    </I18nextProvider>
  );
}
