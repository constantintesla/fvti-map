const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { StoryBlock, StoryConnection, Event, TeamProgress, Team } = require('../models');

// Получить все блоки сюжета для события
router.get('/blocks/:eventId', authenticate, async (req, res) => {
  try {
    const blocks = await StoryBlock.findAll({
      where: { eventId: req.params.eventId },
      include: [
        { model: StoryConnection, as: 'outgoingConnections' },
        { model: StoryConnection, as: 'incomingConnections' }
      ]
    });
    res.json(blocks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать блок сюжета
router.post('/blocks', authenticate, async (req, res) => {
  try {
    const block = await StoryBlock.create(req.body);
    res.status(201).json(block);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить блок сюжета
router.put('/blocks/:id', authenticate, async (req, res) => {
  try {
    const block = await StoryBlock.findByPk(req.params.id);
    if (!block) {
      return res.status(404).json({ error: 'Блок не найден' });
    }
    
    await block.update(req.body);
    res.json(block);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить блок сюжета
router.delete('/blocks/:id', authenticate, async (req, res) => {
  try {
    const block = await StoryBlock.findByPk(req.params.id);
    if (!block) {
      return res.status(404).json({ error: 'Блок не найден' });
    }
    
    await block.destroy();
    res.json({ message: 'Блок удален' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать связь между блоками
router.post('/connections', authenticate, async (req, res) => {
  try {
    const connection = await StoryConnection.create(req.body);
    res.status(201).json(connection);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить связь
router.delete('/connections/:id', authenticate, async (req, res) => {
  try {
    const connection = await StoryConnection.findByPk(req.params.id);
    if (!connection) {
      return res.status(404).json({ error: 'Связь не найдена' });
    }
    
    await connection.destroy();
    res.json({ message: 'Связь удалена' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Проверить выполнение задания
router.post('/check-task', authenticate, async (req, res) => {
  try {
    const { teamId, blockId, submittedCode, submittedPhoto, location } = req.body;
    
    const block = await StoryBlock.findByPk(blockId);
    if (!block) {
      return res.status(404).json({ error: 'Блок не найден' });
    }
    
    let isValid = false;
    let message = '';
    
    switch (block.type) {
      case 'arrival':
        // Проверка геолокации
        if (location) {
          const distance = calculateDistance(
            location.lat, location.lng,
            parseFloat(block.lat), parseFloat(block.lng)
          );
          isValid = distance <= block.radius;
          message = isValid ? 'Задание выполнено!' : `Вы не в нужной зоне. Осталось ${Math.round(distance - block.radius)}м`;
        }
        break;
        
      case 'code':
        isValid = submittedCode === block.code;
        message = isValid ? 'Код верный!' : 'Неверный код';
        break;
        
      case 'photo':
        isValid = !!submittedPhoto;
        message = isValid ? 'Фото получено!' : 'Фото не отправлено';
        break;
        
      case 'qr':
        isValid = submittedCode === block.qrCode;
        message = isValid ? 'QR-код распознан!' : 'Неверный QR-код';
        break;
        
      default:
        message = 'Тип задания не поддерживается';
    }
    
    if (isValid) {
      // Обновляем прогресс команды
      const [progress, created] = await TeamProgress.findOrCreate({
        where: { teamId, blockId },
        defaults: { status: 'completed', completedAt: new Date() }
      });
      
      if (!created) {
        await progress.update({ status: 'completed', completedAt: new Date() });
      }
      
      // Уведомляем через WebSocket
      const io = req.app.get('io');
      if (io) {
        const team = await Team.findByPk(teamId);
        if (team) {
          io.to(`event-${team.eventId}`).emit('task-completed', {
            teamId,
            blockId,
            blockName: block.name
          });
        }
      }
    }
    
    res.json({ isValid, message });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Импортируем утилиту для расчета расстояния
const { calculateDistance } = require('../utils/geo');

module.exports = router;
