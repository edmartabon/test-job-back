import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  getBookingAttachmentsController,
  getBookingDetail,
  listBookings,
} from '../controllers/bookingController.js';
import { listMessages, createMessage } from '../controllers/messageController.js';
import { getBookingsValidation } from '../requests/bookings/getBookingsRequest.js';
import { bookingIdValidation } from '../requests/bookings/bookingIdParamRequest.js';
import { createMessageValidation } from '../requests/messages/createMessageRequest.js';

const router = express.Router();

/**
 * @module BookingRoutes
 * @description Routes handling booking listings, details, attachments, and messages.
 */
router.get('/bookings', authMiddleware, getBookingsValidation, listBookings);
router.get('/bookings/:id', authMiddleware, bookingIdValidation, getBookingDetail);
router.get(
  '/bookings/:id/attachments',
  authMiddleware,
  bookingIdValidation,
  getBookingAttachmentsController
);
router.get('/bookings/:id/messages', authMiddleware, bookingIdValidation, listMessages);
router.post('/bookings/:id/messages', authMiddleware, createMessageValidation, createMessage);

export default router;
