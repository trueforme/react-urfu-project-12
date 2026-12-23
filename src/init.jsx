import { createContext } from 'react';
import { Anchor, Container, MantineProvider, Title } from '@mantine/core';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import '@mantine/core/styles.css';
import LoginPage from './pages/LoginPage.jsx';
import { useAuthStore } from './stores/auth.js';

export const SocketContext = createContext(null);

function ChatPage() {
  const token = useAuthStore((state) => state.token);
  return token ? <Title order={1}>Чат</Title> : <Navigate to="/login" replace />;
}

export default async function init(socket) {
  return (
    <SocketContext.Provider value={socket}>
      <MantineProvider>
        <BrowserRouter>
          <Container component="main" py="xl">
            <Routes>
              <Route path="/" element={<ChatPage />} />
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
