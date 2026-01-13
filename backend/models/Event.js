const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Event = sequelize.define('Event', {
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
  startDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATE
  },
  status: {
    type: DataTypes.ENUM('planned', 'active', 'paused', 'completed'),
    defaultValue: 'planned'
  },
  mapCenterLat: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: false
  },
  mapCenterLng: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: false
  },
  mapZoom: {
    type: DataTypes.INTEGER,
    defaultValue: 13
  }
});

module.exports = Event;
