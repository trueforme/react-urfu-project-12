import { useEffect, useRef, useState } from 'react';
import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { hasLength, isNotEmpty, matchesField, useForm } from '@mantine/form';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.js';

const required = isNotEmpty('Обязательное поле');
const checkUsername = hasLength({ min: 3, max: 20 }, 'От 3 до 20 символов');
const checkConfirmation = matchesField('password', 'Пароли должны совпадать');
const signupRules = {
  username: (value) => required(value) || checkUsername(value),
  password: (value) => required(value) || (value.length < 6 ? 'Не менее 6 символов' : null),
  confirmPassword: (value, values) => required(value) || checkConfirmation(value, values),
};

export default function AuthPage({ signup = false }) {
  const token = useAuthStore((state) => state.token);
  const setSession = useAuthStore((state) => state.setSession);
  const [error, setError] = useState(null);
  const request = useRef(null);
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: signup ? signupRules : { username: required, password: required },
    onValuesChange: () => setError(null),
  });

  useEffect(() => () => request.current?.abort(), []);

  if (token) return <Navigate to="/" replace />;

  const handleSubmit = async ({ username, password }) => {
    if (form.submitting) return;
    setError(null);
    const controller = new AbortController();
    request.current = controller;
    try {
      const response = await fetch(signup ? '/api/v1/signup' : '/api/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
      });
      if (signup && response.status === 409) {
        form.setFieldError('username', 'Такой пользователь уже существует');
        form.getInputNode('username')?.focus();
        return;
      }
      if (!signup && response.status === 401) {
        setError('Неверные имя пользователя или пароль');
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const session = await response.json();
      if (!session.token) throw new Error('В ответе сервера нет токена');
      if (!controller.signal.aborted) setSession(session);
    } catch {
      if (!controller.signal.aborted) {
        setError(signup
          ? 'Не удалось зарегистрироваться. Попробуйте ещё раз.'
          : 'Не удалось выполнить вход. Попробуйте ещё раз.');
      }
    }
  };

  return (
    <Stack maw={360} mx="auto">
      <Title order={1}>{signup ? 'Регистрация' : 'Вход'}</Title>
      <form noValidate onSubmit={form.onSubmit(handleSubmit, (errors) => {
        form.getInputNode(Object.keys(errors)[0])?.focus();
      })}>
        <Stack>
          <TextInput
            label="Имя пользователя"
            name="username"
            autoComplete="username"
            autoFocus
            readOnly={form.submitting}
            required
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label="Пароль"
            name="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            visibilityToggleButtonProps={{ 'aria-label': 'Показать или скрыть пароль' }}
            readOnly={form.submitting}
            required
            {...form.getInputProps('password')}
          />
          {signup && (
            <PasswordInput
              label="Подтвердите пароль"
              name="confirmPassword"
              autoComplete="new-password"
              visibilityToggleButtonProps={{ 'aria-label': 'Показать или скрыть подтверждение пароля' }}
              readOnly={form.submitting}
              required
              {...form.getInputProps('confirmPassword')}
            />
          )}
          {error && <Alert color="red" role="alert">{error}</Alert>}
          <Button type="submit" loading={form.submitting}>
            {signup ? 'Зарегистрироваться' : 'Войти'}
          </Button>
        </Stack>
      </form>
      <Text ta="center">
        {signup ? 'Уже есть аккаунт? ' : 'Нет аккаунта? '}
        <Anchor component={Link} to={signup ? '/login' : '/signup'}>
          {signup ? 'Войти' : 'Регистрация'}
        </Anchor>
      </Text>
    </Stack>
  );
}
