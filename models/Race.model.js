// src/models/Race.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Race = sequelize.define('RACES', {
  race_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  track_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'TRACKS',
      key: 'track_id',
    },
  },
  track_name: {
    type: DataTypes.STRING,
  },
  total_laps: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  start_time: {
    type: DataTypes.DATE,
  },
  end_time: {
    type: DataTypes.DATE,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'scheduled',
  },
}, {
  timestamps: false,
  tableName: 'RACES',
});

export default Race;