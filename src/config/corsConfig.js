import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

/**
 * @module CorsConfig
 * @description Builds a reusable CORS middleware that whitelists configured origins.
 */
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

/**
 * @constant corsMiddleware
 * @description Configured cors middleware instance for the Express app.
 */
export const corsMiddleware = cors({
  origin: (origin, callback) => {
    const allowAll = allowedOrigins.includes('*');
    if (!origin || allowAll || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
});

export default corsMiddleware;
