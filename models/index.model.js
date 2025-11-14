// src/models/index.model.js
import User from './User.model.js';
import NftRacer from './NftRacer.model.js';
import Race from './Race.model.js';
import Track from './Track.model.js';
import RaceResult from './RaceResult.model.js';
import LiveRaceUpdate from './LiveRaceUpdate.model.js';
import PriceHistory from './PriceHistory.model.js';
import Auction from './Auction.model.js';
import Bid from './Bid.model.js';
import Transaction from './Transaction.model.js';
import RacerPerformanceHistory from './RacerPerformanceHistory.model.js';

// === ASSOCIATIONS ===

User.hasMany(Transaction, {
  foreignKey: 'wallet_address',
  sourceKey: 'wallet_address',
  as: 'transactions',
});

User.hasMany(NftRacer, {
  foreignKey: 'user_id',
  sourceKey: 'id',
  as: 'racers',
});

NftRacer.belongsTo(User, {
  foreignKey: 'user_id',
  targetKey: 'id',
  as: 'owner',
});

NftRacer.hasMany(RaceResult, {
  foreignKey: 'racer_id',
  as: 'results',
});

NftRacer.hasMany(PriceHistory, {
  foreignKey: 'racer_id',
  as: 'priceHistory',
});

Race.hasMany(Auction, {
  foreignKey: 'race_id',
  as: 'auctions',
});

NftRacer.hasMany(RacerPerformanceHistory, {
  foreignKey: 'racer_id',
  as: 'performanceHistory',
});

Race.hasMany(RaceResult, {
  foreignKey: 'race_id',
  as: 'results',
});

Race.hasMany(LiveRaceUpdate, {
  foreignKey: 'race_id',
  as: 'liveUpdates',
});

Race.hasMany(RacerPerformanceHistory, {
  foreignKey: 'race_id',
  as: 'performanceAnalytics',
});

Track.hasMany(Race, {
  foreignKey: 'track_id',
  as: 'races',
});

Race.belongsTo(Track, {
  foreignKey: 'track_id',
  as: 'track',
});

Auction.hasMany(Bid, {
  foreignKey: 'auction_id',
  as: 'bids',
});

Bid.belongsTo(Auction, {
  foreignKey: 'auction_id',
  as: 'auction',
});

RaceResult.belongsTo(Race, { foreignKey: 'race_id', as: 'race' });
RaceResult.belongsTo(NftRacer, { foreignKey: 'racer_id', as: 'racer' });

LiveRaceUpdate.belongsTo(Race, { foreignKey: 'race_id', as: 'race' });
LiveRaceUpdate.belongsTo(NftRacer, { foreignKey: 'racer_id', as: 'racer' });

RacerPerformanceHistory.belongsTo(Race, { foreignKey: 'race_id', as: 'race' });
RacerPerformanceHistory.belongsTo(NftRacer, { foreignKey: 'racer_id', as: 'racer' });

PriceHistory.belongsTo(NftRacer, { foreignKey: 'racer_id', as: 'racer' });
Auction.belongsTo(Race, { foreignKey: 'race_id', as: 'race' });

Transaction.belongsTo(User, {
  foreignKey: 'wallet_address',
  targetKey: 'wallet_address',
  as: 'user',
});
Transaction.belongsTo(NftRacer, { foreignKey: 'racer_id', as: 'racer' });
NftRacer.hasMany(Bid, {
  foreignKey: 'racer_id',
  as: 'bids',
});

// NEW: Race -> Bid association
Race.hasMany(Bid, {
  foreignKey: 'race_id',
  as: 'bids',
});

// NEW: Bid -> Race association
Bid.belongsTo(Race, {
  foreignKey: 'race_id',
  as: 'race',
});

// NEW: Bid -> NftRacer association
Bid.belongsTo(NftRacer, {
  foreignKey: 'racer_id',
  as: 'racer',
});

// Export all models
export {
  User,
  NftRacer,
  Race,
  Track,
  RaceResult,
  LiveRaceUpdate,
  PriceHistory,
  Auction,
  Bid,
  Transaction,
  RacerPerformanceHistory,
};