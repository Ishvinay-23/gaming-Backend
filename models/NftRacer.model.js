import sequelize from "../config/db.js";
import { DataTypes } from "sequelize";
const NftRacer = sequelize.define('NFT_RACERS', {
  racer_id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'USERS',
      key: 'id',
    },
  },
  base_speed: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  base_handling: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  aggressiveness: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  rarity: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  current_speed: {
    type: DataTypes.DECIMAL(10, 2),
  },
  current_position: {
    type: DataTypes.INTEGER,
  },
  current_price: {
    type: DataTypes.NUMERIC(20, 8),
  },
  metadata_uri: {
    type: DataTypes.STRING,
  },
  image_url: {
    type: DataTypes.STRING,
  },
}, {
  timestamps: false,
  tableName: 'NFT_RACERS',
});

export default NftRacer;