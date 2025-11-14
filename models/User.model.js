import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const User = sequelize.define('USERS', {
  id:{
    type:DataTypes.UUID,
    defaultValue:DataTypes.UUIDV4,
    allowNull:false,
    unique:true,
    primaryKey: true,
  },
  wallet_address: {
    type: DataTypes.STRING,
    
    allowNull: true,
    unique: true,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  usertype:{
    type: DataTypes.ENUM ('admin','Bidder','racer'),
    allowNull:false,
    
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: { isEmail: true },
  },
  password: {
  type: DataTypes.STRING,
  allowNull: true,
},
  preferences: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: false,
  tableName: 'USERS',
});

export default User;