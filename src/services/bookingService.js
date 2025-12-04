import dotenv from 'dotenv';
import { serviceM8Client } from './serviceM8Client.js';
import { ApiError } from '../utils/apiResponse.js';

dotenv.config();

/**
 * @module BookingService
 * @description Business logic for fetching bookings and attachments from ServiceM8.
 */
const parsedLimit = Number(process.env.SERVICEM8_PAGE_SIZE);
const DEFAULT_LIMIT = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 10;

/**
 * @function mapBooking
 * @description Normalizes ServiceM8 job payload into Booking DTO.
 */
const mapBooking = (job) => ({
  id: job.uuid,
  title: job.job_description || job.description || job.job_number,
  description: job.description || job.job_description || '',
  status: job.status || job.job_status,
  scheduledStart: job.start_time || job.scheduled_start,
  scheduledEnd: job.end_time || job.scheduled_end,
  address: job.address || job.job_address || job.site_address,
  clientName: job.client_name || job.contact_name,
  jobNumber: job.job_number,
  metadata: {
    clientUuid: job.client_uuid,
    lastModified: job.modified || job.updated_at,
  },
});

/**
 * @function mapAttachment
 * @description Transforms ServiceM8 document payload into Attachment DTO.
 */
const mapAttachment = (doc) => ({
  id: doc.uuid,
  filename: doc.name || doc.filename,
  url: doc.url || doc.public_url,
  mimeType: doc.mime_type || doc.content_type,
  createdAt: doc.created || doc.created_at,
  updatedAt: doc.modified || doc.updated_at,
});

/**
 * @function fetchCustomerBookings
 * @description Retrieves bookings filtered by the customer's ServiceM8 client UUID.
 */
export const fetchCustomerBookings = async (user, { page = 1, limit = DEFAULT_LIMIT } = {}) => {
  if (!user.serviceM8ClientUuid) {
    throw new ApiError(
      'Customer is not linked to a ServiceM8 client. Please contact support.',
      400,
      'SERVICEM8_CLIENT_MISSING'
    );
  }

  const jobs = await serviceM8Client.get('job.json', {
    page,
    records_per_page: limit,
    client_uuid: user.serviceM8ClientUuid,
  });

  const bookings = (jobs || []).map(mapBooking);

  return {
    bookings,
    meta: { count: bookings.length, page: Number(page), limit: Number(limit) },
  };
};

/**
 * @function fetchBookingById
 * @description Fetches a single booking ensuring it belongs to the authenticated customer.
 */
export const fetchBookingById = async (user, bookingId) => {
  const jobs = await serviceM8Client.get('job.json', { uuid: bookingId });
  const job = (jobs || []).find((item) => item.uuid === bookingId);

  if (!job) {
    throw new ApiError('Booking not found.', 404, 'BOOKING_NOT_FOUND');
  }

  if (
    user.serviceM8ClientUuid &&
    job.client_uuid &&
    user.serviceM8ClientUuid !== job.client_uuid
  ) {
    throw new ApiError('Booking does not belong to this customer.', 403, 'BOOKING_FORBIDDEN');
  }

  return mapBooking(job);
};

/**
 * @function fetchBookingAttachments
 * @description Returns all attachments for the specified booking.
 */
export const fetchBookingAttachments = async (bookingId) => {
  // ServiceM8 uses 'attachment.json' for job attachments/documents, not 'jobdocument.json'
  const docs = await serviceM8Client.get('attachment.json', {
    related_object: 'job',
    related_object_uuid: bookingId,
  });

  return (docs || []).map(mapAttachment);
};
