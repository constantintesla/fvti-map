# Инструкция по настройке и запуску

## Шаг 1: Установка PostgreSQL с PostGIS

### Windows:
1. Скачайте PostgreSQL с [официального сайта](https://www.postgresql.org/download/windows/)
2. При установке выберите компонент "PostGIS"
3. Или установите PostGIS отдельно после установки PostgreSQL

### Создание базы данных:
```sql
CREATE DATABASE tactical_games;
\c tactical_games
CREATE EXTENSION postgis;
```

## Шаг 2: Установка зависимостей

```bash
npm run install:all
```

## Шаг 3: Настройка Backend

1. Создайте файл `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tactical_games
DB_USER=postgres
DB_PASSWORD=ваш_пароль
PORT=3001
NODE_ENV=development
JWT_SECRET=ваш-секретный-ключ-минимум-32-символа
FRONTEND_URL=http://localhost:3000
```

2. Создайте администратора:
```bash
cd backend
node scripts/create-admin.js
```

Или установите переменные окружения:
```env
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

## Шаг 4: Настройка Telegram Bot

1. Скопируйте `telegram-bot/env-config.txt` в `telegram-bot/.env`:
```bash
cd telegram-bot
cp env-config.txt .env
```

Или создайте файл `telegram-bot/.env` вручную:
```env
TELEGRAM_BOT_TOKEN=8480617395:AAHvyExCwL-qGTrgcEaPkg2NiCvdWZ8Ua7A
API_URL=http://localhost:3001/api
BOT_USERNAME=
```

**Токен бота уже настроен!** ✅

## Шаг 5: Запуск системы

Откройте 3 терминала:

### Терминал 1 - Backend:
```bash
npm run dev:backend
```
Backend будет доступен на http://localhost:3001

### Терминал 2 - Frontend:
```bash
npm run dev:frontend
```
Frontend будет доступен на http://localhost:3000

### Терминал 3 - Telegram Bot:
```bash
npm run dev:bot
```

## Шаг 6: Первый вход

1. Откройте http://localhost:3000
2. Войдите с учетными данными администратора (по умолчанию: admin@example.com / admin123)
3. Создайте первое событие
4. Используйте редактор сюжета для создания заданий

## Использование Telegram бота

1. Создайте группу в Telegram
2. Добавьте бота в группу
3. Бот автоматически зарегистрирует команду
4. Используйте команды:
   - `/help` - Справка
   - `/current_task` - Текущее задание
   - `/status` - Статус команды
   - `/code <код>` - Ввести код
   - Отправка геолокации - Проверка выполнения задания
   - Отправка фото - Фотоподтверждение

## Проверка работы

1. ✅ Backend запущен без ошибок
2. ✅ Frontend открывается в браузере
3. ✅ Telegram бот отвечает на команды
4. ✅ База данных подключена
5. ✅ WebSocket соединение работает (проверьте в консоли браузера)

## Решение проблем

### Ошибка подключения к базе данных:
- Проверьте, что PostgreSQL запущен
- Проверьте параметры в `backend/.env`
- Убедитесь, что база данных создана и PostGIS установлен

### Telegram бот не отвечает:
- Проверьте, что токен правильный в `telegram-bot/.env`
- Убедитесь, что Backend API запущен
- Проверьте логи бота на наличие ошибок

### Frontend не подключается к Backend:
- Проверьте, что Backend запущен на порту 3001
- Проверьте CORS настройки в `backend/server.js`
- Проверьте `FRONTEND_URL` в `backend/.env`
