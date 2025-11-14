// src/models/Transaction.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Transaction = sequelize.define('TRANSACTIONS', {
  tx_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  wallet_address: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: 'USERS',
      key: 'wallet_address',
    },
  },
  racer_id: {
    type: DataTypes.BIGINT,
    references: {
      model: 'NFT_RACERS',
      key: 'racer_id',
    },
  },
  amount: {
    type: DataTypes.NUMERIC(20, 8),
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tx_hash: {
    type: DataTypes.STRING,
    unique: true,
  },
  tx_timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: false,
  tableName: 'TRANSACTIONS',
});

export default Transaction;