// src/models/PriceHistory.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const PriceHistory = sequelize.define('PRICE_HISTORY', {
  price_history_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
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
  price: {
    type: DataTypes.NUMERIC(20, 8),
    allowNull: false,
  },
  reason: {
    type: DataTypes.STRING,
  },
}, {
  timestamps: false,
  tableName: 'PRICE_HISTORY',
});

export default PriceHistory;