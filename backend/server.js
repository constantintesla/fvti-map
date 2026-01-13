const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const sequelize = require('./config/database');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/storyline', require('./routes/storyline'));
app.use('/api/map', require('./routes/map'));

// WebSocket для реального времени
io.on('connection', (socket) => {
  console.log('Клиент подключен:', socket.id);

  socket.on('join-event', (eventId) => {
    socket.join(`event-${eventId}`);
    console.log(`Клиент ${socket.id} присоединился к событию ${eventId}`);
  });

  socket.on('team-location-update', (data) => {
    // Транслируем обновление геолокации команды
    io.to(`event-${data.eventId}`).emit('team-location', data);
  });

  socket.on('task-completed', (data) => {
    // Уведомляем о выполнении задания
    io.to(`event-${data.eventId}`).emit('task-update', data);
  });

  socket.on('disconnect', () => {
    console.log('Клиент отключен:', socket.id);
  });
});

// Экспортируем io для использования в других модулях
app.set('io', io);

// Инициализация базы данных
sequelize.authenticate()
  .then(() => {
    console.log('Подключение к базе данных установлено.');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('Модели синхронизированы с базой данных.');
  })
  .catch(err => {
    console.error('Ошибка подключения к базе данных:', err);
  });

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});

module.exports = { app, io };
