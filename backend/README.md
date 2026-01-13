# Backend API

## Установка

```bash
npm install
```

## Настройка

1. Скопируйте `.env.example` в `.env`
2. Настройте параметры подключения к базе данных PostgreSQL
3. Установите токен Telegram бота

## Создание базы данных

```sql
CREATE DATABASE tactical_games;
CREATE EXTENSION postgis;
```

## Создание администратора

```bash
node scripts/create-admin.js
```

Или установите переменные окружения:
- ADMIN_USERNAME
- ADMIN_EMAIL
- ADMIN_PASSWORD

## Запуск

```bash
npm run dev
```

## API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### События
- `GET /api/events` - Список событий
- `GET /api/events/:id` - Получить событие
- `POST /api/events` - Создать событие
- `PUT /api/events/:id` - Обновить событие
- `DELETE /api/events/:id` - Удалить событие
- `POST /api/events/:id/status` - Изменить статус

### Команды
- `GET /api/teams` - Список команд
- `GET /api/teams/:id` - Получить команду
- `POST /api/teams` - Создать команду
- `PUT /api/teams/:id` - Обновить команду
- `POST /api/teams/:id/location` - Обновить геолокацию

### Сюжет
- `GET /api/storyline/blocks/:eventId` - Блоки сюжета
- `POST /api/storyline/blocks` - Создать блок
- `PUT /api/storyline/blocks/:id` - Обновить блок
- `DELETE /api/storyline/blocks/:id` - Удалить блок
- `POST /api/storyline/connections` - Создать связь
- `POST /api/storyline/check-task` - Проверить задание

### Карта
- `POST /api/map/import-kml` - Импорт KML/KMZ
