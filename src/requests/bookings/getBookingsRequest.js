import { query } from 'express-validator';
import validateRequestMiddleware from '../../middlewares/validateRequestMiddleware.js';

/**
 * @module GetBookingsRequest
 * @description Validates pagination query params for listing bookings.
 */
export const getBookingsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  validateRequestMiddleware,
];
