const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { Event, Team, StoryBlock } = require('../models');

// Получить все события
router.get('/', authenticate, async (req, res) => {
  try {
    const events = await Event.findAll({
      include: [
        { model: Team, as: 'teams' },
        { model: StoryBlock, as: 'storyBlocks' }
      ],
      order: [['startDate', 'DESC']]
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить событие по ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [
        { model: Team, as: 'teams', include: ['players'] },
        { model: StoryBlock, as: 'storyBlocks' }
      ]
    });
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать событие
router.post('/', authenticate, async (req, res) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить событие
router.put('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }
    
    await event.update(req.body);
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить событие
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }
    
    await event.destroy();
    res.json({ message: 'Событие удалено' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Изменить статус события
router.post('/:id/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    const event = await Event.findByPk(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }
    
    await event.update({ status });
    
    // Уведомляем через WebSocket
    const io = req.app.get('io');
    if (io) {
      io.to(`event-${event.id}`).emit('event-status-changed', { eventId: event.id, status });
    }
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
