import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Anchor, Container, MantineProvider, Text, Title } from '@mantine/core';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import '@mantine/core/styles.css';
import LoginPage from './pages/LoginPage.jsx';
import { SocketContext } from './hooks/useChat.js';
import { useAuthStore } from './stores/auth.js';

const ChatPage = lazy(() => import('./pages/ChatPage.jsx'));

function ProtectedChat() {
  const token = useAuthStore((state) => state.token);
  if (!token) return <Navigate to="/login" replace />;
  return (
    <Suspense fallback={<Text role="status">Загрузка чата…</Text>}>
      <ChatPage />
    </Suspense>
  );
}

export default async function init(socket) {
  const queryClient = new QueryClient();
  return (
    <SocketContext.Provider value={socket}>
      <MantineProvider>
        <BrowserRouter>
          <Container component="main" py="xl">
            <Routes>
              <Route path="/" element={(
                <QueryClientProvider client={queryClient}>
                  <ProtectedChat />
                </QueryClientProvider>
              )} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={(
                <>
                  <Title order={1}>404 — Страница не найдена</Title>
                  <Anchor component={Link} to="/">На главную</Anchor>
                </>
              )} />
            </Routes>
          </Container>
        </BrowserRouter>
      </MantineProvider>
    </SocketContext.Provider>
  );
}
