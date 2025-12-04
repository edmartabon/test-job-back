import dotenv from 'dotenv';
import { ApiError } from '../utils/apiResponse.js';

dotenv.config();

/**
 * @module ServiceM8Client
 * @description Minimal HTTP client for interacting with ServiceM8 REST endpoints.
 */
const baseUrl = (process.env.SERVICEM8_BASE_URL || 'https://api.servicem8.com/api_1.0').replace(
  /\/$/,
  ''
);

/**
 * @function buildHeaders
 * @description Creates auth headers using X-API-Key header (ServiceM8 standard).
 * @returns {Object} HTTP headers.
 */
const buildHeaders = () => {
  if (!process.env.SERVICEM8_API_TOKEN) {
    throw new ApiError(
      'ServiceM8 API token is not configured. Set SERVICEM8_API_TOKEN in your .env file.',
      500,
      'SERVICEM8_CONFIG_MISSING'
    );
  }

  // ServiceM8 uses X-API-Key header for authentication
  // Accept header should be application/json
  const headers = {
    'Accept': 'application/json',
    'X-API-Key': process.env.SERVICEM8_API_TOKEN,
  };
  
  return headers;
};

/**
 * @function buildUrl
 * @description Appends query params and normalizes the ServiceM8 endpoint URL.
 */
const buildUrl = (endpoint, query) => {
  const url = new URL(`${baseUrl}/${endpoint.replace(/^\//, '')}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, value);
      }
    });
  }

  return url.toString();
};

/**
 * @function request
 * @description Executes an HTTP request against ServiceM8.
 */
const request = async ({ method = 'GET', endpoint, query, body }) => {
  const url = buildUrl(endpoint, query);
  const headers = {
    ...buildHeaders(),
  };

  let requestBody;
  
  // ServiceM8 API expects form-urlencoded data for POST/PUT/PATCH, NOT JSON
  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    // Convert body object to URLSearchParams (form-urlencoded)
    const formData = new URLSearchParams();
    Object.entries(body).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    requestBody = formData.toString();
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    
    if (process.env.SERVICEM8_DEBUG === 'true') {
      console.log('[ServiceM8] POST body keys:', Object.keys(body || {}));
      console.log('[ServiceM8] POST body (form-encoded):', requestBody);
    }
  }

  if (process.env.SERVICEM8_DEBUG === 'true') {
    // Redact API key when logging
    const loggedHeaders = { ...headers };
    if (loggedHeaders['X-API-Key']) loggedHeaders['X-API-Key'] = '[REDACTED]';
    console.log('[ServiceM8] Request:', { method, url, headers: loggedHeaders });
  }

  const response = await fetch(url, {
    method,
    headers,
    body: requestBody,
  });

  if (!response.ok) {
    // Try to extract body (JSON or text) to provide a clearer error message
    let details = null;
    try {
      details = await response.json();
    } catch (e) {
      try {
        details = await response.text();
      } catch (e2) {
        details = null;
      }
    }

    const detailsStr =
      details && typeof details === 'object' ? JSON.stringify(details) : String(details || '');

    let message = `ServiceM8 request failed with status ${response.status}`;
    if (detailsStr) message += `: ${detailsStr}`;

    if (process.env.SERVICEM8_DEBUG === 'true') {
      console.debug('[ServiceM8] Response error:', { status: response.status, details });
    }

    // Add hint for 401 errors
    if (response.status === 401) {
      message += ' — unauthorized. Check SERVICEM8_API_TOKEN in your .env (get from ServiceM8: Settings > API & Add-ons)';
    }

    throw new ApiError(message, response.status, 'SERVICEM8_REQUEST_FAILED');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};

export const serviceM8Client = {
  get: (endpoint, query) => request({ method: 'GET', endpoint, query }),
  post: (endpoint, body) => {
    if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
      const error = new ApiError(
        `POST request requires a valid body object. Received: ${typeof body}, keys: ${body ? Object.keys(body).length : 0}`,
        400,
        'EMPTY_REQUEST_BODY'
      );
      if (process.env.SERVICEM8_DEBUG === 'true') {
        console.error('[ServiceM8] POST validation failed:', { body, type: typeof body });
      }
      throw error;
    }
    return request({ method: 'POST', endpoint, body });
  },
};
