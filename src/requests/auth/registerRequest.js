import { body } from 'express-validator';
import User from '../../models/userModel.js';
import validateRequestMiddleware from '../../middlewares/validateRequestMiddleware.js';

/**
 * @module RegisterRequest
 * @description Validation chain for customer registration payloads.
 */
export const registerValidation = [
  body('first_name').notEmpty().withMessage('First name is required'),

  body('last_name').notEmpty().withMessage('Last name is required'),

  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .custom(async (email) => {
      const user = await User.findOne({ where: { email } });
      if (user) {
        return Promise.reject('Email already in use');
      }
    }),

  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-\s()]{7,}$/)
    .withMessage('Phone number must contain at least 7 digits'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),

  body('servicem8_client_uuid')
    .optional()
    .isString()
    .withMessage('ServiceM8 client UUID must be a string'),

  body('serviceM8ClientUuid')
    .optional()
    .isString()
    .withMessage('ServiceM8 client UUID must be a string'),

  validateRequestMiddleware,
];
