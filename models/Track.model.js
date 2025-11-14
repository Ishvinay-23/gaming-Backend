// src/models/Track.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Track = sequelize.define('TRACKS', {
  track_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  difficulty: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lap_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  timestamps: false,
  tableName: 'TRACKS',
});

export default Track;