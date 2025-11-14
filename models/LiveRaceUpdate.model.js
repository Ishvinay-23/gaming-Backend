// src/models/LiveRaceUpdate.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const LiveRaceUpdate = sequelize.define('LIVE_RACE_UPDATES', {
  update_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'RACES', key: 'race_id' },
  },
  racer_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: { model: 'NFT_RACERS', key: 'racer_id' },
  },
  update_timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  speed: {
    type: DataTypes.DECIMAL(10, 2),
  },
  position: {
    type: DataTypes.INTEGER,
  },
  lap: {
    type: DataTypes.INTEGER,
  },
  event_type: {
    type: DataTypes.STRING,
  },
}, {
  timestamps: false,
  tableName: 'LIVE_RACE_UPDATES',
});

export default LiveRaceUpdate;