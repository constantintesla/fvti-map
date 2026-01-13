const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Team = sequelize.define('Team', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  telegramGroupId: {
    type: DataTypes.BIGINT,
    unique: true,
    allowNull: true
  },
  telegramGroupName: {
    type: DataTypes.STRING
  },
  startBlockId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  currentBlockId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  startLat: {
    type: DataTypes.DECIMAL(10, 8)
  },
  startLng: {
    type: DataTypes.DECIMAL(11, 8)
  },
  currentLat: {
    type: DataTypes.DECIMAL(10, 8)
  },
  currentLng: {
    type: DataTypes.DECIMAL(11, 8)
  },
  captainTelegramId: {
    type: DataTypes.BIGINT
  },
  status: {
    type: DataTypes.ENUM('registered', 'active', 'completed', 'disqualified'),
    defaultValue: 'registered'
  }
});

module.exports = Team;
