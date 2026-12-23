import { createContext } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ChatPage from './pages/ChatPage.jsx';
import { Anchor, Container, MantineProvider, Title } from '@mantine/core';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import '@mantine/core/styles.css';
import LoginPage from './pages/LoginPage.jsx';
import { useAuthStore } from './stores/auth.js';

export const SocketContext = createContext(null);

function ProtectedChat() {
  const token = useAuthStore((state) => state.token);
  return token ? <ChatPage /> : <Navigate to="/login" replace />;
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
