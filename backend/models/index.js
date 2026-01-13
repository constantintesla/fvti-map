const sequelize = require('../config/database');
const User = require('./User');
const Event = require('./Event');
const Team = require('./Team');
const Player = require('./Player');
const StoryBlock = require('./StoryBlock');
const StoryConnection = require('./StoryConnection');
const TeamProgress = require('./TeamProgress');
const LocationUpdate = require('./LocationUpdate');

// Определение связей
Event.hasMany(Team, { foreignKey: 'eventId', as: 'teams' });
Team.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

Team.hasMany(Player, { foreignKey: 'teamId', as: 'players' });
Player.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });

Event.hasMany(StoryBlock, { foreignKey: 'eventId', as: 'storyBlocks' });
StoryBlock.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

StoryBlock.hasMany(StoryConnection, { 
  foreignKey: 'fromBlockId', 
  as: 'outgoingConnections' 
});
StoryBlock.hasMany(StoryConnection, { 
  foreignKey: 'toBlockId', 
  as: 'incomingConnections' 
});

Team.hasMany(TeamProgress, { foreignKey: 'teamId', as: 'progress' });
TeamProgress.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });
TeamProgress.belongsTo(StoryBlock, { foreignKey: 'blockId', as: 'block' });

Team.hasMany(LocationUpdate, { foreignKey: 'teamId', as: 'locations' });
LocationUpdate.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });

module.exports = {
  sequelize,
  User,
  Event,
  Team,
  Player,
  StoryBlock,
  StoryConnection,
  TeamProgress,
  LocationUpdate
};
