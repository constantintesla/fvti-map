const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TeamProgress = sequelize.define('TeamProgress', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  status: {
    type: DataTypes.ENUM('locked', 'active', 'completed', 'failed'),
    defaultValue: 'locked'
  },
  completedAt: {
    type: DataTypes.DATE
  },
  submittedCode: {
    type: DataTypes.STRING
  },
  submittedPhoto: {
    type: DataTypes.STRING // URL к фото
  },
  waitStartedAt: {
    type: DataTypes.DATE
  }
});

module.exports = TeamProgress;
