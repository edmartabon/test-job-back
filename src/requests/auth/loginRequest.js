import { body } from 'express-validator';
import validateRequestMiddleware from '../../middlewares/validateRequestMiddleware.js';

/**
 * @module LoginRequest
 * @description Validation chain for customer login payloads. Requires either an email or a phone number
 * as the identifier, plus a password.
 */
export const loginValidation = [
  // Ensure at least one identifier is present
  body().custom((_, { req }) => {
    if (!req.body.email && !req.body.phone) {
      throw new Error('Either email or phone number is required');
    }
    return true;
  }),

  // If provided, email must be valid
  body('email').optional().isEmail().withMessage('Valid email is required'),

  // Password is always required
  body('password').notEmpty().withMessage('Password is required'),

  // If provided, phone must match a simple phone format
  body('phone')
    .optional()
    .matches(/^[0-9+\-\s()]{7,}$/)
    .withMessage('Phone number must contain at least 7 digits'),

  validateRequestMiddleware,
];
