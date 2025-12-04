import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { errorResponse } from '../utils/apiResponse.js';

dotenv.config();

/**
 * @module AuthMiddleware
 * @description Middleware to authenticate JWT tokens for protected routes.
 */

/**
 * @function authMiddleware
 * @description Validates the JWT token from the Authorization header.
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Object} JSON response if token is missing or invalid; otherwise, proceeds to the next middleware
 */
export const authMiddleware = (req, res, next) => {
  try {
    // Get token from Authorization header (format: Bearer <token>)
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return errorResponse(res, 401, 'Access denied. No token provided.', 'NO_TOKEN');
    }

    // Extract token from 'Bearer <token>'
    const token = authHeader.split(' ')[1];
    if (!token) {
      return errorResponse(res, 401, 'Access denied. Malformed token.', 'MALFORMED_TOKEN');
    }

    // Verify token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return errorResponse(res, 403, 'Invalid or expired token.', 'INVALID_TOKEN');
      }

      // Attach decoded user data to request object
      req.user = decoded;
      next(); // Continue to next middleware
    });
  } catch (error) {
    return errorResponse(res, 500, 'Server error during token validation.', 'TOKEN_VALIDATION_ERROR', error.message);
  }
};
