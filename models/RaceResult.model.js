// src/models/RaceResult.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const RaceResult = sequelize.define('RACE_RESULTS', {
  race_result_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'RACES',
      key: 'race_id',
    },
  },
  racer_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'NFT_RACERS',
      key: 'racer_id',
    },
  },
  finish_position: {
    type: DataTypes.INTEGER,
  },
  total_time: {
    type: DataTypes.DECIMAL(12, 3),
  },
  avg_speed: {
    type: DataTypes.DECIMAL(10, 2),
  },
  overtakes: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  crashes: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  reward_tokens: {
    type: DataTypes.NUMERIC(20, 8),
    defaultValue: 0,
  },
}, {
  timestamps: false,
  tableName: 'RACE_RESULTS',
});

export default RaceResult;