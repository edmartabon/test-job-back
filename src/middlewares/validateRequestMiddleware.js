import { validationResult } from 'express-validator';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * @module ValidateRequestMiddleware
 * @description Middleware to handle validation errors globally.
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const validateRequestMiddleware = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return errorResponse(
      res,
      422,
      'Validation failed. Some fields contain invalid or missing data.',
      'VALIDATION_ERROR',
      errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
        value: err.value,
      }))
    );
  }

  next();
};

export default validateRequestMiddleware;
