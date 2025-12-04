/**
 * @module ApiResponse
 * @description Helper functions for creating consistent API responses.
 */

/**
 * @function successResponse
 * @param {Object} res - Express response instance
 * @param {any} data - Main payload
 * @param {Object} [meta] - Optional metadata (pagination, counts, etc.)
 * @param {number} [statusCode=200] - HTTP status code
 * @returns {Object} JSON response
 */
export const successResponse = (res, data, meta = undefined, statusCode = 200) => {
  const payload = {
    success: true,
    data,
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};

/**
 * @function errorResponse
 * @param {Object} res - Express response instance
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Human readable description
 * @param {string} [code] - Machine readable code
 * @param {Array|Object} [details] - Extra error metadata
 * @returns {Object} JSON response
 */
export const errorResponse = (res, statusCode, message, code, details) => {
  const payload = {
    success: false,
    error: {
      message,
    },
  };

  if (code) {
    payload.error.code = code;
  }

  if (details) {
    payload.error.details = details;
  }

  return res.status(statusCode).json(payload);
};

/**
 * @class ApiError
 * @description Custom error that bubbles up to the error middleware with metadata.
 */
export class ApiError extends Error {
  constructor(message, statusCode = 500, code, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
