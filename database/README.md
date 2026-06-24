# База данных

PostgreSQL 16. Схема описана декларативно в [backend/prisma/schema.prisma](../backend/prisma/schema.prisma)
и применяется автоматически при старте backend-контейнера:

1. `prisma migrate deploy` — применяет миграции (каталог `backend/prisma/migrations`);
2. при отсутствии миграций — fallback `prisma db push`;
3. `npm run seed` — наполняет демо-данными (админ, дома, квартиры, события).

## Сущности

| Таблица       | Назначение                                   |
| ------------- | -------------------------------------------- |
| `Admin`       | администраторы веб-панели (JWT)              |
| `User`        | жители — пользователи Telegram-бота          |
| `Building`    | дома                                         |
| `Entrance`    | подъезды                                     |
| `Apartment`   | квартиры                                     |
| `AccessEvent` | события открытия контейнерной площадки       |
| `AuditLog`    | журнал действий системы                      |
| `Setting`     | настройки системы (key-value)                |

## Данные

Данные хранятся в Docker volume `db_data`. Для полного сброса:

```bash
docker compose down -v
```
