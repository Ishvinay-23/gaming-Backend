// src/models/Bid.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Bid = sequelize.define('BIDS', {
  bid_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  auction_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'AUCTIONS', key: 'auction_id' },
  },
  race_id:{
     type: DataTypes.INTEGER,
    allowNull:false,
    references:{ model: 'RACES', key: 'race_id' }
  },
  racer_id:{
      type: DataTypes.BIGINT,
    allowNull:false,
    references:{ model: 'NFT_RACERS', key: 'racer_id' }
  },
  bidder_wallet: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  bid_amount: {
    type: DataTypes.NUMERIC(20, 8),
    allowNull: false,
  },
  bid_timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: false,
  tableName: 'BIDS',
});

export default Bid;