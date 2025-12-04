import { connectDB } from './db.js';

/**
 * @function startServer
 * @description Initializes the database connection and starts the server only if successful.
 */
export const startServer = async (app, retries = 5, delay = 5000) => {
  const PORT = process.env.PORT || 3000;

  while (retries > 0) {
    try {
      await connectDB(); // Ensure DB connection before starting the server
      app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
      });
      return;
    } catch (error) {
      console.error(`❌ Database connection failed: ${error.message}`);
      retries -= 1;

      if (retries === 0) {
        console.error('❌ All retry attempts failed. Exiting...');
        process.exit(1);
      }

      console.log(`🔄 Retrying database connection in ${delay / 1000} seconds...`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
};
