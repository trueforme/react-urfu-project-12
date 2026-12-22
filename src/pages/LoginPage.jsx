import { Button, PasswordInput, Stack, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function LoginPage() {
  const form = useForm({ initialValues: { username: '', password: '' } });

  return (
    <Stack maw={360} mx="auto">
      <Title order={1}>Вход</Title>
      <form onSubmit={(event) => event.preventDefault()}>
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
          <Button type="submit">Войти</Button>
        </Stack>
      </form>
    </Stack>
  );
}
