import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

/**
 * @description Defines the User model for the database.
 * @table users
 * @access Private (Internal Model)
 */
const User = sequelize.define(
  'user',
  {
    /**
     * @description Primary key, auto-incremented.
     */
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    /**
     * @description User's first name.
     */
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    /**
     * @description User's last name.
     */
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    /**
     * @description Unique email address of the user.
     */
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    /**
     * @description Hashed password of the user.
     */
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    /**
     * @description Contact phone number used for login verification.
     */
    phone_number: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    /**
     * @description External ServiceM8 client identifier used to fetch bookings.
     */
    serviceM8ClientUuid: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: 'users',
    underscored: true,
  }
);

export default User;
