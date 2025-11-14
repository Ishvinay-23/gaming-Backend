// src/models/RacerPerformanceHistory.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const RacerPerformanceHistory = sequelize.define('RACER_PERFORMANCE_HISTORY', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  racer_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: { model: 'NFT_RACERS', key: 'racer_id' },
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'RACES', key: 'race_id' },
  },
  finish_position: {
    type: DataTypes.INTEGER,
  },
  rating_change: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  xp_gain: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  performance_score: {
    type: DataTypes.DECIMAL(10, 2),
  },
}, {
  timestamps: false,
  tableName: 'RACER_PERFORMANCE_HISTORY',
});

export default RacerPerformanceHistory;