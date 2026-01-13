# Tactical Storyline Manager

**Система управления сюжетными тактическими играми на местности**

Веб-система для организации и проведения военно-тактических игр на местности (страйкбол, эирсофт, лазертаг, квесты) с нелинейным сюжетом. Ключевая идея: **Редактор сюжета + Трекинг команд в реальном времени + Интеграция с Telegram**.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-green)
![License](https://img.shields.io/badge/license-ISC-lightgrey)

---

## 📋 Содержание

- [Описание](#описание)
- [Возможности](#возможности)
- [Архитектура](#архитектура)
- [Требования](#требования)
- [Установка](#установка)
- [Настройка](#настройка)
- [Запуск](#запуск)
- [Использование](#использование)
- [API Документация](#api-документация)
- [Telegram Bot](#telegram-bot)
- [Структура проекта](#структура-проекта)
- [Технологии](#технологии)
- [Разработка](#разработка)
- [FAQ](#faq)
- [Лицензия](#лицензия)

---

## 🎯 Описание

Tactical Storyline Manager — это комплексная система для организации тактических игр на местности с поддержкой нелинейных сюжетов и отслеживания команд в реальном времени.

### Для кого предназначена система:

- **Организаторы (админы)**: Удобный инструмент для планирования игрового поля, создания ветвящихся сценариев и мониторинга хода игры
- **Команды и игроки**: Взаимодействие через Telegram-бота для получения задач, отправки геолокации и подтверждения выполнения условий
- **Зрители**: Возможность смотреть на карте в реальном времени перемещение команд и статус выполнения задач

---

## ✨ Возможности

### Редактор сюжета
- ✅ Визуальный редактор блок-схем с drag-and-drop интерфейсом
- ✅ Создание блоков заданий с привязкой к точкам на карте
- ✅ Ветвящиеся сюжеты с множественными путями прохождения
- ✅ Различные типы заданий: достижение точки, ожидание, ввод кода, фотоподтверждение, QR-код, выбор

### Карта и геолокация
- ✅ Интерактивная карта на базе Leaflet/OpenStreetMap
- ✅ Импорт точек интереса из KML/KMZ файлов
- ✅ Трекинг команд в реальном времени
- ✅ Отображение пройденных маршрутов
- ✅ Проверка нахождения в заданной зоне

### Telegram интеграция
- ✅ Автоматическая регистрация команд при добавлении бота в группу
- ✅ Получение заданий через бота
- ✅ Отправка геолокации для проверки выполнения
- ✅ Ввод кодов и отправка фотографий
- ✅ Отслеживание live location от капитана команды

### Мониторинг
- ✅ Живая карта с обновлениями в реальном времени (WebSocket)
- ✅ Статус выполнения заданий всеми командами
- ✅ История перемещений
- ✅ Лог событий

---

## 🏗 Архитектура

Система состоит из трех основных компонентов:

```
┌─────────────────┐
│   Frontend      │  React приложение (порт 3000)
│   (Админка)     │  - Дашборд
└────────┬────────┘  - Редактор сюжета
         │           - Живая карта
         │
         ▼
┌─────────────────┐
│   Backend API   │  Node.js + Express (порт 3001)
│   (REST + WS)   │  - REST API
└────────┬────────┘  - WebSocket для real-time
         │           - PostgreSQL + PostGIS
         │
         ├──────────► Telegram Bot API
         │
         ▼
┌─────────────────┐
│  Telegram Bot   │  node-telegram-bot-api
│  (Для игроков)  │  - Групповые чаты
└─────────────────┘  - Личные сообщения
```

---

## 📦 Требования

### Обязательные:
- **Node.js** >= 16.0.0
- **PostgreSQL** >= 12.0
- **PostGIS** расширение для PostgreSQL
- **npm** или **yarn**

### Опциональные:
- **Git** для клонирования репозитория

---

## 🚀 Установка

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd "fvti map"
```

### 2. Установка зависимостей

```bash
npm run install:all
```

Эта команда установит зависимости для всех компонентов:
- Backend
- Frontend
- Telegram Bot

---

## ⚙️ Настройка

### 1. Настройка базы данных

Создайте базу данных PostgreSQL:

```sql
-- Подключитесь к PostgreSQL
psql -U postgres

-- Создайте базу данных
CREATE DATABASE tactical_games;

-- Подключитесь к новой базе
\c tactical_games

-- Установите расширение PostGIS
CREATE EXTENSION postgis;

-- Проверьте установку
SELECT PostGIS_version();
```

### 2. Настройка Backend

Создайте файл `backend/.env`:

```env
# База данных
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tactical_games
DB_USER=postgres
DB_PASSWORD=ваш_пароль

# Сервер
PORT=3001
NODE_ENV=development

# JWT
JWT_SECRET=ваш-секретный-ключ-минимум-32-символа

# Telegram Bot
TELEGRAM_BOT_TOKEN=8480617395:AAHvyExCwL-qGTrgcEaPkg2NiCvdWZ8Ua7A

# CORS
FRONTEND_URL=http://localhost:3000
```

### 3. Настройка Telegram Bot

Создайте файл `telegram-bot/.env`:

```env
TELEGRAM_BOT_TOKEN=8480617395:AAHvyExCwL-qGTrgcEaPkg2NiCvdWZ8Ua7A
API_URL=http://localhost:3001/api
BOT_USERNAME=
```

**Примечание**: Токен бота уже настроен в файле `telegram-bot/env-config.txt`. Просто скопируйте его содержимое в `.env`.

### 4. Создание администратора

```bash
cd backend
node scripts/create-admin.js
```

Или установите переменные окружения перед запуском скрипта:

```env
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

---

## ▶️ Запуск

### Разработка (Development)

Откройте **3 терминала**:

#### Терминал 1 - Backend:
```bash
npm run dev:backend
```
Backend будет доступен на http://localhost:3001

#### Терминал 2 - Frontend:
```bash
npm run dev:frontend
```
Frontend будет доступен на http://localhost:3000

#### Терминал 3 - Telegram Bot:
```bash
npm run dev:bot
```

### Продакшн (Production)

```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm install -g serve
serve -s build
```

---

## 📖 Использование

### Первый запуск

1. **Откройте браузер**: http://localhost:3000
2. **Войдите** с учетными данными администратора
3. **Создайте событие** через кнопку "Создать событие"
4. **Настройте карту**: укажите центр карты (широта/долгота)

### Создание сюжета

1. Перейдите в **"Редактор сюжета"** для вашего события
2. **Добавьте блоки** заданий через кнопку "+ Добавить блок"
3. **Настройте каждый блок**:
   - Название и описание
   - Тип задания
   - Координаты на карте
   - Радиус допустимой погрешности
   - Дополнительные параметры (код, время ожидания и т.д.)
4. **Создайте связи** между блоками (перетащите от одного блока к другому)
5. **Сохраните** изменения

### Работа с командами

1. **Создайте группу** в Telegram
2. **Добавьте бота** в группу
3. Бот **автоматически зарегистрирует** команду
4. В админ-панели **назначьте команде**:
   - Событие
   - Стартовую точку
   - Начальный блок сюжета

### Мониторинг игры

1. Откройте **"Живая карта"** для события
2. Наблюдайте за:
   - Текущими позициями команд
   - Пройденными маршрутами
   - Статусом выполнения заданий

---

## 🔌 API Документация

### Аутентификация

#### Регистрация
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@example.com",
  "password": "password123"
}
```

#### Вход
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}

Response:
{
  "token": "jwt-token",
  "user": { ... }
}
```

### События

```http
GET    /api/events              # Список событий
GET    /api/events/:id          # Получить событие
POST   /api/events              # Создать событие
PUT    /api/events/:id          # Обновить событие
DELETE /api/events/:id          # Удалить событие
POST   /api/events/:id/status   # Изменить статус
```

### Команды

```http
GET  /api/teams                    # Список команд
GET  /api/teams/:id                # Получить команду
POST /api/teams                    # Создать команду
PUT  /api/teams/:id                # Обновить команду
POST /api/teams/:id/location       # Обновить геолокацию
```

### Сюжет

```http
GET    /api/storyline/blocks/:eventId    # Блоки сюжета
POST   /api/storyline/blocks             # Создать блок
PUT    /api/storyline/blocks/:id         # Обновить блок
DELETE /api/storyline/blocks/:id         # Удалить блок
POST   /api/storyline/connections        # Создать связь
POST   /api/storyline/check-task         # Проверить задание
```

### Карта

```http
POST /api/map/import-kml    # Импорт KML/KMZ файлов
```

**Все запросы (кроме auth) требуют заголовок:**
```
Authorization: Bearer <token>
```

---

## 🤖 Telegram Bot

### Команды бота

#### В групповом чате:
- `/start` или `/help` - Справка по командам
- `/current_task` - Получить текущее задание
- `/status` - Статус команды
- `/code <код>` - Ввести код для задания

#### Автоматические функции:
- **Регистрация команды**: При добавлении бота в группу
- **Отслеживание геолокации**: Live location от капитана
- **Проверка заданий**: При отправке геолокации или фото

### Использование

1. **Создайте группу** в Telegram
2. **Добавьте бота** в группу (через @BotFather или поиск)
3. Бот **автоматически зарегистрирует** команду
4. **Назначьте капитана** в админ-панели (для live location)
5. Команда может **получать задания** и **отправлять ответы** через бота

---

## 📁 Структура проекта

```
tactical-storyline-manager/
├── backend/                    # Backend API
│   ├── config/                # Конфигурация
│   │   └── database.js        # Настройки БД
│   ├── middleware/            # Middleware
│   │   └── auth.js            # Аутентификация
│   ├── models/                # Модели Sequelize
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Team.js
│   │   ├── Player.js
│   │   ├── StoryBlock.js
│   │   ├── StoryConnection.js
│   │   ├── TeamProgress.js
│   │   ├── LocationUpdate.js
│   │   └── index.js
│   ├── routes/                # API маршруты
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── teams.js
│   │   ├── storyline.js
│   │   └── map.js
│   ├── utils/                 # Утилиты
│   │   └── geo.js             # Гео-логика
│   ├── scripts/               # Скрипты
│   │   └── create-admin.js    # Создание админа
│   ├── server.js              # Главный файл сервера
│   ├── package.json
│   └── README.md
│
├── frontend/                  # React приложение
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/        # React компоненты
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── EventEditor.js
│   │   │   ├── StorylineEditor.js
│   │   │   └── LiveMap.js
│   │   ├── context/           # Context API
│   │   │   └── AuthContext.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── README.md
│
├── telegram-bot/              # Telegram бот
│   ├── bot.js                 # Главный файл бота
│   ├── package.json
│   ├── env-config.txt         # Конфигурация (скопировать в .env)
│   └── README.md
│
├── package.json               # Корневой package.json
├── README.md                  # Этот файл
├── SETUP.md                   # Детальная инструкция по настройке
└── тз.txt                     # Техническое задание
```

---

## 🛠 Технологии

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Socket.io** - WebSocket для real-time
- **Sequelize** - ORM для PostgreSQL
- **PostgreSQL** - Реляционная БД
- **PostGIS** - Расширение для геоданных
- **JWT** - Аутентификация
- **bcryptjs** - Хеширование паролей

### Frontend
- **React** - UI библиотека
- **React Router** - Маршрутизация
- **Leaflet** - Интерактивные карты
- **React Flow** - Редактор блок-схем
- **Socket.io Client** - WebSocket клиент
- **Axios** - HTTP клиент

### Telegram Bot
- **node-telegram-bot-api** - Telegram Bot API

### Инструменты разработки
- **nodemon** - Автоперезагрузка при разработке
- **dotenv** - Переменные окружения

---

## 🔧 Разработка

### Добавление нового типа задания

1. Обновите модель `StoryBlock` в `backend/models/StoryBlock.js`
2. Добавьте обработку в `backend/routes/storyline.js` (функция `check-task`)
3. Обновите UI в `frontend/src/components/StorylineEditor.js`

### Добавление нового API endpoint

1. Создайте роут в `backend/routes/`
2. Подключите в `backend/server.js`
3. Добавьте документацию в этот README

### Тестирование

```bash
# Backend тесты (если добавлены)
cd backend
npm test

# Frontend тесты
cd frontend
npm test
```

---

## ❓ FAQ

### Как импортировать точки из KML?

1. Перейдите в редактор события
2. Используйте API endpoint `/api/map/import-kml`
3. Или добавьте функционал в UI (можно расширить)

### Бот не отвечает на команды

- Проверьте, что токен правильный в `telegram-bot/.env`
- Убедитесь, что Backend API запущен
- Проверьте логи бота на наличие ошибок

### Команды не отображаются на карте

- Проверьте, что команда зарегистрирована
- Убедитесь, что капитан отправляет live location
- Проверьте WebSocket соединение в консоли браузера

### Ошибка подключения к базе данных

- Проверьте, что PostgreSQL запущен
- Проверьте параметры в `backend/.env`
- Убедитесь, что PostGIS установлен: `CREATE EXTENSION postgis;`

### Как изменить порты?

Измените переменные окружения:
- Backend: `PORT=3001` в `backend/.env`
- Frontend: настройте в `frontend/package.json` или через переменную окружения

---

## 📝 Лицензия

ISC License

---

## 👥 Авторы

Разработано в соответствии с техническим заданием.

---

## 📞 Поддержка

При возникновении проблем:
1. Проверьте раздел [FAQ](#faq)
2. Изучите логи в консоли
3. Проверьте настройки в `.env` файлах

---

**Удачной игры! 🎮**
