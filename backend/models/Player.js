const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Player = sequelize.define('Player', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  telegramId: {
    type: DataTypes.BIGINT,
    allowNull: false,
    unique: true
  },
  username: {
    type: DataTypes.STRING
  },
  firstName: {
    type: DataTypes.STRING
  },
  lastName: {
    type: DataTypes.STRING
  },
  role: {
    type: DataTypes.ENUM('captain', 'player', 'medic'),
    defaultValue: 'player'
  },
  isLocationSharing: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

module.exports = Player;
