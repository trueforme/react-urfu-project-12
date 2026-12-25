# Чат (Slack)

[![hexlet-check](https://github.com/trueforme/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/trueforme/react-urfu-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/ose685


## Стек

- JavaScript

## Установка

Понадобятся Node.js 22.12 или новее, npm и Make.

```bash
git clone https://github.com/trueforme/react-urfu-project-12.git
cd react-urfu-project-12
make install
```

## Локальный запуск

```bash
make build
make start
```

Откройте http://localhost:5001 — сервер чата отдаёт собранный фронтенд из `dist/` и обслуживает API и Socket.IO.

Для разработки оставьте `make start` запущенным и выполните `npm run dev` во втором терминале. Откройте адрес Vite из терминала (обычно http://localhost:5173). Запросы к `/api` и `/socket.io` будут направлены на сервер чата.

## Проверка чата в двух браузерах

В первом браузере войдите с логином и паролем `admin`. Во втором браузере на странице входа нажмите «Регистрация» и создайте нового пользователя. Имя должно содержать от 3 до 20 символов, пароль — не менее 6 символов.

После регистрации чат откроется автоматически. Отправьте по сообщению в канал `general` из каждого браузера и убедитесь, что сообщения появляются в обоих окнах без перезагрузки.

Сервер хранит данные в памяти. После перезапуска история очищается, а тестового пользователя нужно создать заново.

## Мониторинг ошибок

Клиент использует [Sentry SDK для React](https://docs.sentry.io/platforms/javascript/guides/react/). Он собирает необработанные ошибки браузера и ошибки React. Подходит клиентский DSN проекта в Sentry или [Bugsink](https://www.bugsink.com/docs/quickstart/).

Для локального запуска скопируйте `.env.example` в `.env.local` и задайте `VITE_SENTRY_DSN`. Значение попадает в браузерную сборку, поэтому используйте только публичный DSN. Без него мониторинг отключён. После изменения переменной перезапустите Vite или заново выполните `npm run build`.

## Публикация на Render

В [Render Blueprints](https://dashboard.render.com/blueprints) подключите репозиторий с файлом [render.yaml](./render.yaml) и при создании сервиса укажите `VITE_SENTRY_DSN`. Для опубликованного приложения нужен доступный из браузеров пользователей HTTPS-адрес коллектора. Один веб-сервис запускает Fastify и обслуживает интерфейс, API и Socket.IO.

Для проверки откройте опубликованный чат и выполните в консоли браузера команду ниже. В разделе Issues проекта должна появиться ошибка `Hexlet Chat monitoring check` с окружением `production`.

```js
window.dispatchEvent(new ErrorEvent('error', { error: new Error('Hexlet Chat monitoring check') }));
```

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
