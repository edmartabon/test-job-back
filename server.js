import express from 'express';
import dotenv from 'dotenv';
import routes from './src/routes/index.js';
import errorHandler from './src/middlewares/errorMiddleware.js';
import { startServer } from './src/config/serverSetup.js';
import { corsMiddleware } from './src/config/corsConfig.js';

/**
 * @function dotenv.config
 * @description Loads environment variables from a .env file into process.env.
 */
dotenv.config();

/**
 * @constant app
 * @description Initializes the Express application.
 */
const app = express();

app.use(corsMiddleware);
app.options('*', corsMiddleware);

/**
 * @description Middleware to parse incoming JSON requests.
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * @route /api
 * @description Includes all routes from the routes folder
 */
app.use('/api', routes);

/**
 * @description Global error handling middleware.
 * Catches and processes application errors to ensure consistent API responses.
 */
app.use(errorHandler);

/**
 * @function startServer
 * @description Bootstraps and starts the Express application.
 * @param {Object} app - The Express application instance.
 */
startServer(app);

/**
 * @returns {Object} The initialized Express application instance.
 */
export default app;
