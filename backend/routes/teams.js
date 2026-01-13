const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { Team, Player, Event, StoryBlock, TeamProgress, LocationUpdate } = require('../models');

// Получить все команды
router.get('/', authenticate, async (req, res) => {
  try {
    const { eventId } = req.query;
    const where = eventId ? { eventId } : {};
    
    const teams = await Team.findAll({
      where,
      include: [
        { model: Player, as: 'players' },
        { model: Event, as: 'event' }
      ]
    });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить команду по ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id, {
      include: [
        { model: Player, as: 'players' },
        { model: Event, as: 'event' },
        { model: TeamProgress, as: 'progress', include: ['block'] },
        { model: LocationUpdate, as: 'locations', limit: 100, order: [['timestamp', 'DESC']] }
      ]
    });
    
    if (!team) {
      return res.status(404).json({ error: 'Команда не найдена' });
    }
    
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить команду по Telegram Group ID
router.get('/by-telegram-group/:groupId', async (req, res) => {
  try {
    const team = await Team.findOne({
      where: { telegramGroupId: req.params.groupId },
      include: [
        { model: Player, as: 'players' }
      ]
    });
    
    if (!team) {
      return res.status(404).json({ error: 'Команда не найдена' });
    }
    
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Регистрация команды из Telegram
router.post('/register-from-telegram', async (req, res) => {
  try {
    const { telegramGroupId, telegramGroupName, members } = req.body;
    
    // Проверяем, не зарегистрирована ли уже команда
    let team = await Team.findOne({ where: { telegramGroupId } });
    
    if (team) {
      return res.json(team);
    }
    
    // Создаем команду
    team = await Team.create({
      name: telegramGroupName,
      telegramGroupId,
      telegramGroupName,
      status: 'registered'
    });
    
    // Добавляем игроков
    if (members && Array.isArray(members)) {
      for (const member of members) {
        await Player.create({
          teamId: team.id,
          telegramId: member.id,
          username: member.username,
          firstName: member.first_name,
          lastName: member.last_name
        });
      }
    }
    
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать команду
router.post('/', authenticate, async (req, res) => {
  try {
    const team = await Team.create(req.body);
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить команду
router.put('/:id', authenticate, async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Команда не найдена' });
    }
    
    await team.update(req.body);
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Добавить игрока в команду
router.post('/:id/players', authenticate, async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id);
    if (!team) {
      return res.status(404).json({ error: 'Команда не найдена' });
    }
    
    const player = await Player.create({
      ...req.body,
      teamId: team.id
    });
    
    res.status(201).json(player);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить геолокацию команды
router.post('/:id/location', async (req, res) => {
  try {
    const { lat, lng, accuracy } = req.body;
    const team = await Team.findByPk(req.params.id);
    
    if (!team) {
      return res.status(404).json({ error: 'Команда не найдена' });
    }
    
    // Обновляем текущую позицию команды
    await team.update({ currentLat: lat, currentLng: lng });
    
    // Сохраняем обновление в историю
    const locationUpdate = await LocationUpdate.create({
      teamId: team.id,
      lat,
      lng,
      accuracy
    });
    
    // Отправляем через WebSocket
    const io = req.app.get('io');
    if (io && team.eventId) {
      io.to(`event-${team.eventId}`).emit('team-location', {
        teamId: team.id,
        teamName: team.name,
        lat,
        lng,
        timestamp: locationUpdate.timestamp
      });
    }
    
    res.json(locationUpdate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
