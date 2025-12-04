import { errorResponse } from '../utils/apiResponse.js';

/**
 * @module ErrorMiddleware
 * @description Centralized error-handling middleware to return consistent API error responses.
 */
const errorMiddleware = (err, req, res, next) => {
  console.error(`[ERROR]: ${err.message}`, err);

  const statusCode = err.statusCode || 500;
  const details = err.details || (process.env.NODE_ENV === 'development' ? err.stack : undefined);

  return errorResponse(res, statusCode, err.message || 'Internal Server Error', err.code, details);
};

export default errorMiddleware;
