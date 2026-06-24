# ♻️ Система мониторинга и анализа обращения с ТБО

Информационная система мониторинга и анализа обращения с твёрдыми бытовыми отходами
в многоквартирном жилом комплексе. Жители открывают ограждение контейнерной площадки
через Telegram-бота, а администраторы видят статистику и аналитику в веб-панели.

## Архитектура

```
                         ┌──────────────┐
   Telegram-бот ───────► │   Backend    │ ◄─────── Веб-панель (React)
   (Telegraf)            │   Express    │           Ant Design / Recharts
                         │   Prisma     │
                         └──────┬───────┘
                                │
                   ┌────────────┼─────────────┐
                   ▼            ▼              ▼
              PostgreSQL   Устройство     Журналы /
                           (ESP32 /       аналитика
                           симулятор)
```

Все запросы проходят через **Nginx reverse proxy** (единая точка входа):

| Путь        | Назначение                          |
| ----------- | ----------------------------------- |
| `/`         | Веб-панель администратора (SPA)     |
| `/api/`     | Backend REST API                    |
| `/api/docs` | Swagger / OpenAPI                   |

## Компоненты

| Каталог       | Технологии                                            |
| ------------- | ----------------------------------------------------- |
| `backend/`    | Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT, Swagger |
| `frontend/`   | React, TypeScript, Vite, Ant Design, React Query, Recharts (FSD) |
| `bot/`        | Telegraf (Telegram-бот для жителей)                   |
| `device/`     | Симулятор устройства доступа + прошивка ESP32 (`esp32/`) |
| `nginx/`      | Reverse proxy                                         |
| `database/`   | Документация по схеме БД                              |

## Запуск через Docker Compose (одна команда)

### 1. Настройте окружение

```bash
cp .env.example .env
```

В `.env` обязательно укажите **`BOT_TOKEN`** (получить у [@BotFather](https://t.me/BotFather)).
Остальные значения можно оставить по умолчанию для локального запуска.

### 2. Запустите

```bash
docker compose up -d --build
```

После старта:

- **Веб-панель:** http://localhost:8080
- **Swagger:** http://localhost:8080/api/docs
- **Логин администратора:** `admin@example.com` / `admin123`

Backend автоматически применяет миграции и наполняет БД демо-данными
(дома, подъезды, квартиры, пользователи и события), поэтому дашборд сразу не пустой.

> Если `BOT_TOKEN` не задан — все сервисы кроме бота поднимутся нормально.

## Сценарий «Выбросить мусор»

1. Житель нажимает кнопку **🗑 Выбросить мусор** в Telegram-боте.
2. Бот делает запрос `POST /api/bot/users/:telegramId/throw-trash` к backend.
3. Backend отправляет команду устройству (`POST /api/gate/open`).
4. Устройство открывает ограждение на `GATE_OPEN_SECONDS` секунд.
5. Событие сохраняется в `AccessEvent`, действие — в `AuditLog`.
6. Бот сообщает жителю результат.

## Локальная разработка (без Docker)

Нужны Node.js 20+ и работающий PostgreSQL.

```bash
# Backend
cd backend
cp .env.example .env        # укажите DATABASE_URL
npm install
npm run prisma:dev          # миграции
npm run seed                # демо-данные
npm run dev                 # http://localhost:4000

# Frontend
cd ../frontend
npm install
npm run dev                 # http://localhost:5173 (proxy на :4000)

# Device (симулятор)
cd ../device
npm install
npm start                   # http://localhost:5000

# Bot
cd ../bot
cp .env.example .env        # укажите BOT_TOKEN
npm install
npm run dev
```

## Веб-панель администратора

- **Дашборд** — зарегистрированные пользователи, открытия за сутки/месяц, активность по домам / подъездам / квартирам.
- **Аналитика** — графики использования по дням и по часам, самые активные квартиры,
  распределение нагрузки по домам, прогноз загрузки на 7 дней.
- **Администрирование** — управление пользователями, домами, подъездами и квартирами,
  журнал событий, аудит, экспорт отчётов в **Excel** и **PDF**.

## Frontend: Feature-Sliced Design

```
src/
├── app/        # провайдеры, роутинг, стили
├── pages/      # login, dashboard, analytics, users, buildings, events, audit
├── widgets/    # layout, stat-cards, activity-charts
├── features/   # auth, export-reports
├── entities/   # user, building, event, stats (типы + API-хуки)
└── shared/     # api-клиент, конфиг, утилиты, ui
```

## Безопасность

- **JWT** — аутентификация администраторов веб-панели.
- **API-ключ (`x-api-key`)** — аутентификация запросов бота к backend.
- Helmet, CORS, валидация входных данных (zod).

## Развёртывание на сервере Linux

```bash
git clone <repo> && cd <repo>
cp .env.example .env        # задайте секреты и BOT_TOKEN
docker compose up -d --build
```

Смените `JWT_SECRET`, `BOT_API_KEY`, `ADMIN_PASSWORD` и `POSTGRES_PASSWORD`
на production-значения. При необходимости поменяйте `HTTP_PORT`.
