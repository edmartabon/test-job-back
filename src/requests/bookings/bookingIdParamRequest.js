import { param } from 'express-validator';
import validateRequestMiddleware from '../../middlewares/validateRequestMiddleware.js';

/**
 * @module BookingIdParamRequest
 * @description Shared validation rules for routes that require a booking identifier param.
 */
export const bookingIdRules = [
  param('id').notEmpty().withMessage('Booking ID is required'),
];

export const bookingIdValidation = [...bookingIdRules, validateRequestMiddleware];
