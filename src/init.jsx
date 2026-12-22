import { createContext } from 'react';
import { Anchor, Container, MantineProvider, Title } from '@mantine/core';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import '@mantine/core/styles.css';
import LoginPage from './pages/LoginPage.jsx';

export const SocketContext = createContext(null);

export default async function init(socket) {
  return (
    <SocketContext.Provider value={socket}>
      <MantineProvider>
        <BrowserRouter>
          <Container component="main" py="xl">
            <Routes>
              <Route path="/" element={(
                <>
                  <Title order={1}>Чат</Title>
                  <Anchor component={Link} to="/login">Войти</Anchor>
                </>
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
