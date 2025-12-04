import { serviceM8Client } from './serviceM8Client.js';
import { ApiError } from '../utils/apiResponse.js';

/**
 * @module ServiceM8CustomerService
 * @description Helpers for synchronising local customers with ServiceM8 clients.
 */

/**
 * @function createServiceM8Client
 * @description Creates a ServiceM8 company record (customer/client).
 * @param {Object} payload - Company fields as expected by ServiceM8 API.
 * @returns {Promise<Object>} The ServiceM8 company object with uuid.
 */
export const createServiceM8Client = async (payload) => {
  if (process.env.SERVICEM8_DEBUG === 'true') {
    console.log('[ServiceM8CustomerService] Creating company with payload:', payload);
  }

  // Ensure we have required fields
  if (!payload || Object.keys(payload).length === 0) {
    throw new ApiError(
      'Cannot create ServiceM8 company: payload is empty',
      400,
      'INVALID_PAYLOAD'
    );
  }

  // ServiceM8 uses 'company.json' for customer/client records
  // Note: ServiceM8 uses 'name' field, not 'company_name'
  const formattedPayload = {
    name: payload.company_name || payload.name,
    contact_first: payload.contact_first_name || payload.contact_first,
    contact_last: payload.contact_last_name || payload.contact_last,
    email: payload.contact_email || payload.email,
    mobile: payload.contact_mobile || payload.mobile,
  };

  // Remove undefined values
  Object.keys(formattedPayload).forEach(key => {
    if (formattedPayload[key] === undefined) {
      delete formattedPayload[key];
    }
  });

  const response = await serviceM8Client.post('company.json', formattedPayload);

  if (process.env.SERVICEM8_DEBUG === 'true') {
    console.log('[ServiceM8CustomerService] Create response:', response);
  }

  // ServiceM8 returns {errorCode: 0, message: "OK"} on success
  // We need to fetch the created company to get the UUID
  // The company name is unique, so we can search by it
  if (response && response.errorCode === 0) {
    // Fetch the newly created company by name
    const companies = await serviceM8Client.get('company.json', {
      '%search': formattedPayload.name,
      'limit': 1
    });

    if (companies && companies.length > 0) {
      const company = companies[0];
      if (process.env.SERVICEM8_DEBUG === 'true') {
        console.log('[ServiceM8CustomerService] Company created with UUID:', company.uuid);
      }
      return company;
    }
  }

  throw new ApiError(
    'Failed to create or retrieve ServiceM8 company record.',
    502,
    'SERVICEM8_COMPANY_CREATE_FAILED'
  );
};
