import {
  fetchCustomerBookings,
  fetchBookingById,
  fetchBookingAttachments,
} from '../services/bookingService.js';
import { getMessagesForBooking } from '../services/messageService.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * @module BookingController
 * @description Handles retrieval of bookings, booking details, and attachments.
 */

/**
 * @function listBookings
 * @description Lists paginated bookings for the authenticated customer.
 */
export const listBookings = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || undefined;

    const { bookings, meta } = await fetchCustomerBookings(req.user, { page, limit });
    return successResponse(res, bookings, meta);
  } catch (error) {
    next(error);
  }
};

/**
 * @function getBookingDetail
 * @description Returns single booking details plus attachment/message summary counts.
 */
export const getBookingDetail = async (req, res, next) => {
  try {
    const booking = await fetchBookingById(req.user, req.params.id);
    const attachments = await fetchBookingAttachments(req.params.id);
    const messages = await getMessagesForBooking(req.params.id, req.user.id);

    return successResponse(res, {
      ...booking,
      summary: {
        attachmentsCount: attachments.length,
        messagesCount: messages.length,
        lastMessageAt: messages.length ? messages[messages.length - 1].createdAt : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @function getBookingAttachmentsController
 * @description Fetches attachments for a booking after asserting customer ownership.
 */
export const getBookingAttachmentsController = async (req, res, next) => {
  try {
    await fetchBookingById(req.user, req.params.id);
    const attachments = await fetchBookingAttachments(req.params.id);
    return successResponse(res, attachments);
  } catch (error) {
    next(error);
  }
};
