import { fetchBookingById } from '../services/bookingService.js';
import {
  createMessageForBooking,
  getMessagesForBooking,
} from '../services/messageService.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * @module MessageController
 * @description Manages booking message retrieval and creation.
 */

/**
 * @function listMessages
 * @description Lists all messages for a booking owned by the authenticated customer.
 */
export const listMessages = async (req, res, next) => {
  try {
    await fetchBookingById(req.user, req.params.id);
    const messages = await getMessagesForBooking(req.params.id, req.user.id);
    return successResponse(res, messages);
  } catch (error) {
    next(error);
  }
};

/**
 * @function createMessage
 * @description Persists a new message authored by the authenticated customer.
 */
export const createMessage = async (req, res, next) => {
  try {
    await fetchBookingById(req.user, req.params.id);
    const message = await createMessageForBooking(
      req.params.id,
      req.user.id,
      req.body.text,
      'customer'
    );
    return successResponse(res, message, undefined, 201);
  } catch (error) {
    next(error);
  }
};
