import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();

/**
 * @description Get the __dirname equivalent in ES modules.
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * @description Dynamically imports and registers all route files in the current directory, except `index.js`.
 */
const routesPath = __dirname;

fs.readdirSync(routesPath).forEach((file) => {
  if (file !== 'index.js' && file.endsWith('.js')) {
    import(path.join(routesPath, file))
      .then((routeModule) => {
        router.use(routeModule.default);
      })
      .catch((error) => {
        console.error(`❌ Error loading route file: ${file}`, error);
      });
  }
});

export default router;
