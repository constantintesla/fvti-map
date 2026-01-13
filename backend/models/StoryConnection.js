const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StoryConnection = sequelize.define('StoryConnection', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fromBlockId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  toBlockId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  condition: {
    type: DataTypes.STRING, // Опциональное условие для перехода
    allowNull: true
  },
  label: {
    type: DataTypes.STRING // Метка для отображения в редакторе
  }
});

module.exports = StoryConnection;
