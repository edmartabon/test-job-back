const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(process.cwd(), '.env'),
});

const buildConfig = () => ({
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || null,
  database: process.env.DB_NAME || 'back',
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development',
});

module.exports = {
  development: buildConfig(),
  test: buildConfig(),
  production: buildConfig(),
};
