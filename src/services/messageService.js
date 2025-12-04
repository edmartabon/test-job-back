import Message from '../models/messageModel.js';

/**
 * @module MessageService
 * @description Data access helpers for booking messages.
 */

/**
 * @function getMessagesForBooking
 * @description Fetches chronological messages for a booking filtered by user.
 */
export const getMessagesForBooking = async (bookingId, userId) => {
  return Message.findAll({
    where: { bookingId, userId },
    order: [['createdAt', 'ASC']],
  });
};

/**
 * @function createMessageForBooking
 * @description Persists a new booking message.
 */
export const createMessageForBooking = async (bookingId, userId, text, senderType = 'customer') => {
  return Message.create({
    bookingId,
    userId,
    text,
    senderType,
  });
};
