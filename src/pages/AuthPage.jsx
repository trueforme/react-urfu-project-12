import { useEffect, useRef, useState } from 'react';
import { Alert, Anchor, Button, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { hasLength, isNotEmpty, matchesField, useForm } from '@mantine/form';
import { Trans, useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router-dom';
import apiRoutes from '../apiRoutes.js';
import { useAuthStore } from '../stores/index.js';
import { useErrorNotification } from '../hooks/useErrorNotification.js';

const usernameLength = { min: 3, max: 20 };
const minPasswordLength = 6;

function getValidationRules(t, signup) {
  const required = isNotEmpty(t('validation.required'));
  if (!signup) return { username: required, password: required };

  const checkUsername = hasLength(usernameLength, t('validation.length', usernameLength));
  const checkConfirmation = matchesField('password', t('validation.passwordsMismatch'));
  const shortPassword = t('validation.passwordLength', { min: minPasswordLength });
  return {
    username: (value) => required(value) || checkUsername(value),
    password: (value) => required(value) || (value.length < minPasswordLength ? shortPassword : null),
    confirmPassword: (value, values) => required(value) || checkConfirmation(value, values),
  };
}

export default function AuthPage({ signup = false }) {
  const { t } = useTranslation();
  const token = useAuthStore((state) => state.token);
  const setSession = useAuthStore((state) => state.setSession);
  const [error, setError] = useState(null);
  useErrorNotification(error === 'auth.signupFailed' || error === 'auth.loginFailed');
  const request = useRef(null);
  const form = useForm({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: getValidationRules(t, signup),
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
      const response = await fetch(signup ? apiRoutes.signup() : apiRoutes.login(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
      });
      if (signup && response.status === 409) {
        form.setFieldError('username', t('auth.usernameTaken'));
        form.getInputNode('username')?.focus();
        return;
      }
      if (!signup && response.status === 401) {
        setError('auth.invalidCredentials');
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const session = await response.json();
      if (!session.token) throw new Error(t('auth.missingToken'));
      if (!controller.signal.aborted) setSession(session);
    } catch (error) {
      if (!controller.signal.aborted) {
        if (import.meta.env.DEV) console.error(error);
        setError(signup ? 'auth.signupFailed' : 'auth.loginFailed');
      }
    }
  };

  const focusFirstError = (errors) => {
    form.getInputNode(Object.keys(errors)[0])?.focus();
  };

  return (
    <Stack maw={360} mx="auto">
      <Title order={1}>{t(signup ? 'auth.signupTitle' : 'auth.loginTitle')}</Title>
      <form noValidate onSubmit={(event) => form.onSubmit(handleSubmit, focusFirstError)(event)}>
        <Stack>
          <TextInput
            label={t(signup ? 'auth.username' : 'auth.nickname')}
            withAsterisk={false}
            name="username"
            autoComplete="username"
            readOnly={form.submitting}
            required
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label={t('auth.password')}
            withAsterisk={false}
            name="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            visibilityToggleButtonProps={{ 'aria-label': t('auth.togglePassword') }}
            readOnly={form.submitting}
            required
            {...form.getInputProps('password')}
          />
          {signup && (
            <PasswordInput
              label={t('auth.confirmPassword')}
              withAsterisk={false}
              name="confirmPassword"
              autoComplete="new-password"
              visibilityToggleButtonProps={{ 'aria-label': t('auth.toggleConfirmation') }}
              readOnly={form.submitting}
              required
              {...form.getInputProps('confirmPassword')}
            />
          )}
          {error && <Alert color="red" role="alert">{t(error)}</Alert>}
          <Button type="submit" loading={form.submitting}>
            {t(signup ? 'auth.signup' : 'auth.login')}
          </Button>
        </Stack>
      </form>
      <Text ta="center">
        <Trans
          i18nKey={signup ? 'auth.loginPrompt' : 'auth.signupPrompt'}
          components={{ action: <Anchor component={Link} to={signup ? '/login' : '/signup'} /> }}
        />
      </Text>
    </Stack>
  );
}
