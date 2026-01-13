const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const apiUrl = process.env.API_URL || 'http://localhost:3001/api';

if (!token) {
  console.error('TELEGRAM_BOT_TOKEN не установлен в .env файле');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

// Хранилище для отслеживания геолокации
const locationTrackers = new Map(); // teamId -> { intervalId, lastLocation }

// Получаем информацию о боте один раз при запуске
let botInfo = null;
bot.getMe().then(me => {
  botInfo = me;
  console.log(`Бот запущен: @${me.username} (${me.id})`);
});

// Обработка добавления бота в группу
bot.on('new_chat_members', async (msg) => {
  const chatId = msg.chat.id;
  const chatTitle = msg.chat.title;
  const newMembers = msg.new_chat_members;
  
  // Проверяем, добавлен ли бот
  const isBotAdded = newMembers.some(m => 
    m.is_bot && (botInfo && m.id === botInfo.id)
  );
  
  if (isBotAdded) {
    try {
      // Получаем информацию о группе
      const chat = await bot.getChat(chatId);
      const members = await bot.getChatMembersCount(chatId);
      
      // Регистрируем команду в системе
      const response = await axios.post(`${apiUrl}/teams/register-from-telegram`, {
        telegramGroupId: chatId,
        telegramGroupName: chatTitle || chat.title,
        members: await getGroupMembers(chatId)
      });
      
      await bot.sendMessage(chatId, 
        `✅ Команда "${chatTitle}" зарегистрирована!\n\n` +
        `Используйте команды:\n` +
        `/start_game - Начать игру\n` +
        `/current_task - Текущее задание\n` +
        `/send_location - Отправить геолокацию\n` +
        `/help - Справка`
      );
    } catch (error) {
      console.error('Ошибка регистрации команды:', error);
      await bot.sendMessage(chatId, '❌ Ошибка регистрации команды. Обратитесь к администратору.');
    }
  }
});

// Получение участников группы
async function getGroupMembers(chatId) {
  try {
    const members = [];
    // Telegram API не позволяет напрямую получить список участников
    // Используем альтернативный подход через события
    return members;
  } catch (error) {
    console.error('Ошибка получения участников:', error);
    return [];
  }
}

// Обработка геолокации в реальном времени
bot.on('location', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const location = msg.location;
  
  try {
    // Находим команду по telegramGroupId
    const teamResponse = await axios.get(`${apiUrl}/teams/by-telegram-group/${chatId}`);
    const team = teamResponse.data;
    
    if (!team) {
      return;
    }
    
    // Проверяем, является ли пользователь капитаном
    const player = team.players?.find(p => p.telegramId === userId.toString());
    const isCaptain = player?.role === 'captain' || team.captainTelegramId === userId;
    
    // Если это капитан и включена трансляция - отправляем в систему
    if (isCaptain && msg.location.live_period) {
      // Это live location - начинаем отслеживание
      startLocationTracking(team.id, chatId, userId);
    } else {
      // Обычная геолокация - проверяем задание
      await checkLocationForTask(team.id, location, chatId);
    }
    
    // Отправляем обновление в систему
    await axios.post(`${apiUrl}/teams/${team.id}/location`, {
      lat: location.latitude,
      lng: location.longitude,
      accuracy: location.horizontal_accuracy
    });
    
  } catch (error) {
    console.error('Ошибка обработки геолокации:', error);
  }
});

// Начало отслеживания live location
function startLocationTracking(teamId, chatId, userId) {
  // Останавливаем предыдущее отслеживание, если было
  if (locationTrackers.has(teamId)) {
    clearInterval(locationTrackers.get(teamId).intervalId);
  }
  
  // Запускаем периодическое обновление
  const intervalId = setInterval(async () => {
    try {
      // Получаем последнюю геолокацию капитана
      // В реальности нужно использовать Telegram Bot API для получения live location
      // Здесь упрощенная версия
    } catch (error) {
      console.error('Ошибка отслеживания геолокации:', error);
    }
  }, 30000); // Каждые 30 секунд
  
  locationTrackers.set(teamId, { intervalId, chatId, userId });
}

// Проверка геолокации для выполнения задания
async function checkLocationForTask(teamId, location, chatId) {
  try {
    const teamResponse = await axios.get(`${apiUrl}/teams/${teamId}`);
    const team = teamResponse.data;
    
    if (!team.currentBlockId) {
      return;
    }
    
    // Проверяем задание
    const checkResponse = await axios.post(`${apiUrl}/storyline/check-task`, {
      teamId,
      blockId: team.currentBlockId,
      location: {
        lat: location.latitude,
        lng: location.longitude
      }
    });
    
    const { isValid, message } = checkResponse.data;
    
    if (isValid) {
      await bot.sendMessage(chatId, `✅ ${message}\n\nЗадание выполнено!`);
    } else {
      await bot.sendMessage(chatId, `❌ ${message}`);
    }
  } catch (error) {
    console.error('Ошибка проверки задания:', error);
  }
}

// Обработка текстовых сообщений
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const userId = msg.from.id;
  
  if (!text) return;
  
  // Команды
  if (text.startsWith('/')) {
    const command = text.split(' ')[0];
    
    switch (command) {
      case '/start':
      case '/help':
        await bot.sendMessage(chatId,
          '📋 Доступные команды:\n\n' +
          '/current_task - Текущее задание\n' +
          '/send_location - Отправить геолокацию\n' +
          '/code <код> - Ввести код\n' +
          '/status - Статус команды'
        );
        break;
        
      case '/current_task':
        await sendCurrentTask(chatId);
        break;
        
      case '/status':
        await sendTeamStatus(chatId);
        break;
        
      default:
        if (text.startsWith('/code ')) {
          const code = text.split(' ').slice(1).join(' ');
          await handleCodeInput(chatId, userId, code);
        }
    }
  }
});

// Отправка текущего задания
async function sendCurrentTask(chatId) {
  try {
    const teamResponse = await axios.get(`${apiUrl}/teams/by-telegram-group/${chatId}`);
    const team = teamResponse.data;
    
    if (!team || !team.currentBlockId) {
      await bot.sendMessage(chatId, '❌ Нет активного задания');
      return;
    }
    
    const blockResponse = await axios.get(`${apiUrl}/storyline/blocks/${team.currentBlockId}`);
    const block = blockResponse.data;
    
    const message = 
      `📌 Задание: ${block.name}\n\n` +
      `${block.description || block.instructions}\n\n` +
      `📍 Координаты: ${block.lat}, ${block.lng}\n` +
      `🎯 Радиус: ${block.radius}м\n\n` +
      `Тип: ${getTaskTypeName(block.type)}`;
    
    // Отправляем карту
    await bot.sendLocation(chatId, parseFloat(block.lat), parseFloat(block.lng));
    await bot.sendMessage(chatId, message);
    
  } catch (error) {
    console.error('Ошибка отправки задания:', error);
    await bot.sendMessage(chatId, '❌ Ошибка получения задания');
  }
}

// Обработка ввода кода
async function handleCodeInput(chatId, userId, code) {
  try {
    const teamResponse = await axios.get(`${apiUrl}/teams/by-telegram-group/${chatId}`);
    const team = teamResponse.data;
    
    if (!team || !team.currentBlockId) {
      await bot.sendMessage(chatId, '❌ Нет активного задания');
      return;
    }
    
    const checkResponse = await axios.post(`${apiUrl}/storyline/check-task`, {
      teamId: team.id,
      blockId: team.currentBlockId,
      submittedCode: code
    });
    
    const { isValid, message } = checkResponse.data;
    
    if (isValid) {
      await bot.sendMessage(chatId, `✅ ${message}`);
    } else {
      await bot.sendMessage(chatId, `❌ ${message}`);
    }
  } catch (error) {
    console.error('Ошибка проверки кода:', error);
    await bot.sendMessage(chatId, '❌ Ошибка проверки кода');
  }
}

// Отправка статуса команды
async function sendTeamStatus(chatId) {
  try {
    const teamResponse = await axios.get(`${apiUrl}/teams/by-telegram-group/${chatId}`);
    const team = teamResponse.data;
    
    if (!team) {
      await bot.sendMessage(chatId, '❌ Команда не найдена');
      return;
    }
    
    const message = 
      `📊 Статус команды: ${team.name}\n\n` +
      `Статус: ${getStatusName(team.status)}\n` +
      `Участников: ${team.players?.length || 0}\n` +
      `Текущее задание: ${team.currentBlockId ? 'Активно' : 'Нет'}`;
    
    await bot.sendMessage(chatId, message);
  } catch (error) {
    console.error('Ошибка получения статуса:', error);
    await bot.sendMessage(chatId, '❌ Ошибка получения статуса');
  }
}

// Обработка фото
bot.on('photo', async (msg) => {
  const chatId = msg.chat.id;
  const photo = msg.photo[msg.photo.length - 1]; // Берем самое большое фото
  
  try {
    const teamResponse = await axios.get(`${apiUrl}/teams/by-telegram-group/${chatId}`);
    const team = teamResponse.data;
    
    if (!team || !team.currentBlockId) {
      return;
    }
    
    // Скачиваем фото
    const file = await bot.getFile(photo.file_id);
    const photoUrl = `https://api.telegram.org/file/bot${token}/${file.file_path}`;
    
    // Проверяем задание с фото
    const checkResponse = await axios.post(`${apiUrl}/storyline/check-task`, {
      teamId: team.id,
      blockId: team.currentBlockId,
      submittedPhoto: photoUrl
    });
    
    const { isValid, message } = checkResponse.data;
    
    if (isValid) {
      await bot.sendMessage(chatId, `✅ ${message}`);
    } else {
      await bot.sendMessage(chatId, `❌ ${message}`);
    }
  } catch (error) {
    console.error('Ошибка обработки фото:', error);
  }
});

// Вспомогательные функции
function getTaskTypeName(type) {
  const types = {
    'arrival': 'Достижение точки',
    'wait': 'Ожидание',
    'code': 'Ввод кода',
    'photo': 'Фотоподтверждение',
    'qr': 'QR-код',
    'choice': 'Выбор'
  };
  return types[type] || type;
}

function getStatusName(status) {
  const statuses = {
    'registered': 'Зарегистрирована',
    'active': 'Активна',
    'completed': 'Завершена',
    'disqualified': 'Дисквалифицирована'
  };
  return statuses[status] || status;
}

console.log('Telegram бот запущен...');
