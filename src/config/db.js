import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

/**
 * @module DatabaseConfig
 * @description Initializes Sequelize ORM with MySQL connection settings.
 */

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD || process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development',
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

/**
 * @function connectDB
 * @description Establishes a connection to the database with retry logic.
 * @param {number} retries - Number of retry attempts (default: 5).
 * @param {number} delay - Delay between retries in milliseconds (default: 5000ms).
 */
const connectDB = async (retries = 5, delay = 5000) => {
  while (retries) {
    try {
      await sequelize.authenticate();
      console.log('✅ Database connected successfully.');
      return;
    } catch (error) {
      console.error(`❌ Database connection failed: ${error.message}`);
      retries -= 1;

      if (!retries) {
        console.error('❌ All retry attempts failed. Exiting...');
        process.exit(1); // Exit process on final failure
      }

      console.log(`🔄 Retrying database connection in ${delay / 1000} seconds...`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
};

export { sequelize, connectDB };
