// src/models/Auction.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Auction = sequelize.define('AUCTIONS', {
  auction_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'RACES', key: 'race_id' },
  },
  seller_wallet: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  starting_price: {
    type: DataTypes.NUMERIC(20, 8),
    allowNull: false,
  },
  current_bid: {
    type: DataTypes.NUMERIC(20, 8),
  },
  highest_bidder_wallet: {
    type: DataTypes.STRING,
  },
  min_increment: {
    type: DataTypes.NUMERIC(20, 8),
    allowNull: false,
  },
  start_time: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  end_time: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'active',
  },
}, {
  timestamps: false,
  tableName: 'AUCTIONS',
});

export default Auction;