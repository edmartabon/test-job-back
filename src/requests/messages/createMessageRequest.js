import { body } from 'express-validator';
import { bookingIdRules } from '../bookings/bookingIdParamRequest.js';
import validateRequestMiddleware from '../../middlewares/validateRequestMiddleware.js';

/**
 * @module CreateMessageRequest
 * @description Validates payloads for POST /bookings/:id/messages.
 */
export const createMessageValidation = [
  ...bookingIdRules,
  body('text')
    .isString()
    .withMessage('Message text must be a string')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message text must be between 1 and 1000 characters'),
  validateRequestMiddleware,
];
