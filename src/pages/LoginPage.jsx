import { useState } from 'react';
import { Alert, Button, PasswordInput, Stack, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [error, setError] = useState(null);
  const form = useForm({ initialValues: { username: '', password: '' } });

  const handleSubmit = async ({ username, password }) => {
    setError(null);
    try {
      const response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (response.status === 401) {
        setError('Неверные имя пользователя или пароль');
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const session = await response.json();
      if (!session.token) throw new Error('В ответе сервера нет токена');
      setSession(session);
      navigate('/', { replace: true });
    } catch {
      setError('Не удалось выполнить вход. Попробуйте ещё раз.');
    }
  };

  return (
    <Stack maw={360} mx="auto">
      <Title order={1}>Вход</Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            label="Имя пользователя"
            name="username"
            autoComplete="username"
            required
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label="Пароль"
            name="password"
            autoComplete="current-password"
            visibilityToggleButtonProps={{ 'aria-label': 'Показать или скрыть пароль' }}
            required
            {...form.getInputProps('password')}
          />
          {error && <Alert color="red" role="alert">{error}</Alert>}
          <Button type="submit" loading={form.submitting}>Войти</Button>
        </Stack>
      </form>
    </Stack>
  );
}
