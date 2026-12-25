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
npm ci
```

## Локальный запуск

```bash
make build
make start
```

Откройте http://localhost:5001 — сервер чата отдаёт собранный фронтенд из `dist/` и обслуживает API и Socket.IO.

Для разработки оставьте `make start` запущенным и выполните `npm run dev` во втором терминале. Откройте адрес Vite из терминала (обычно http://localhost:5173). Запросы к `/api` и `/socket.io` будут направлены на сервер чата.

## Проверка чата в двух браузерах

В первом браузере войдите с логином и паролем `admin`. Для второго браузера создайте тестового пользователя на запущенном локальном сервере.

```bash
curl -X POST http://localhost:5001/api/v1/signup -H 'Content-Type: application/json' -d '{"username":"tester","password":"test123"}'
```

Во втором браузере войдите с логином `tester` и паролем `test123`. В обоих браузерах откроется канал `general`. Отправьте по сообщению из каждого браузера и убедитесь, что сообщения появляются в обоих окнах без перезагрузки.

Сервер хранит данные в памяти. После перезапуска история очищается, а тестового пользователя нужно создать заново.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
