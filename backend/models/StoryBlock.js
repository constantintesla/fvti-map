const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StoryBlock = sequelize.define('StoryBlock', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  instructions: {
    type: DataTypes.TEXT
  },
  type: {
    type: DataTypes.ENUM(
      'arrival',      // Достижение точки
      'wait',         // Ожидание
      'code',         // Ввод кода
      'photo',        // Фотоподтверждение
      'qr',           // QR-код
      'choice'        // Выбор (ветвление)
    ),
    allowNull: false
  },
  // Координаты точки на карте
  lat: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  lng: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  // Радиус допустимой погрешности (в метрах)
  radius: {
    type: DataTypes.INTEGER,
    defaultValue: 50
  },
  // Параметры в зависимости от типа
  waitTime: {
    type: DataTypes.INTEGER, // в минутах, для типа 'wait'
    allowNull: true
  },
  code: {
    type: DataTypes.STRING, // для типа 'code'
    allowNull: true
  },
  qrCode: {
    type: DataTypes.STRING, // для типа 'qr'
    allowNull: true
  },
  // Позиция в редакторе
  positionX: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  positionY: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  }
});

module.exports = StoryBlock;
