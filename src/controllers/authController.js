import User from '../models/userModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { successResponse, ApiError } from '../utils/apiResponse.js';
import { createServiceM8Client } from '../services/serviceM8CustomerService.js';

dotenv.config();

/**
 * @module AuthController
 * @description Handles user authentication, including registration and login.
 */

/**
 * @function registerUser
 * @description Registers a new user, hashes their password, and stores it in the database.
 * @route POST /api/auth/register
 * @access Public
 * @param {Object} req - Express request object (contains user details in req.body)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function for error handling
 * @returns {Object} JSON response with success message and user details
 */
export const registerUser = async (req, res, next) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      phone,
      servicem8_client_uuid,
      serviceM8ClientUuid: camelServiceM8ClientUuid,
    } = req.body;

    let serviceM8ClientUuid = camelServiceM8ClientUuid || servicem8_client_uuid;

    if (!serviceM8ClientUuid) {
      const serviceM8Client = await createServiceM8Client({
        company_name: `${first_name} ${last_name}`.trim(),
        contact_first_name: first_name,
        contact_last_name: last_name,
        contact_email: email,
        contact_mobile: phone,
        status: 'Customer',
      });

      serviceM8ClientUuid = serviceM8Client.uuid;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      first_name,
      last_name,
      email,
      phone_number: phone,
      password: hashedPassword,
      serviceM8ClientUuid,
    });

    return successResponse(
      res,
      {
        id: newUser.id,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        email: newUser.email,
        phone: newUser.phone_number,
        serviceM8ClientUuid: newUser.serviceM8ClientUuid,
      },
      undefined,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @function loginUser
 * @description Authenticates a user and returns a JWT token upon successful login.
 * @route POST /api/auth/login
 * @access Public
 * @param {Object} req - Express request object (contains email and password in req.body)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function for error handling
 * @returns {Object} JSON response with success message and JWT token
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password, phone } = req.body;

    // Find user by email OR phone number depending on which identifier was provided
    let user = null;
    if (email) {
      user = await User.findOne({ where: { email } });
    } else if (phone) {
      user = await User.findOne({ where: { phone_number: phone } });
    }

    if (!user) {
      throw new ApiError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
    }

    // Verify password only (identifier already matched above)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new ApiError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
    }

    const expiresInEnv = process.env.JWT_EXPIRES_IN || '1h';
    const expiresInSeconds = Number.isNaN(Number(expiresInEnv))
      ? 3600
      : Number(expiresInEnv);

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        serviceM8ClientUuid: user.serviceM8ClientUuid,
      },
      process.env.JWT_SECRET,
      { expiresIn: expiresInEnv }
    );

    return successResponse(res, {
      tokenType: 'Bearer',
      accessToken: token,
      expiresIn: expiresInSeconds,
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000).toISOString(),
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone_number,
        serviceM8ClientUuid: user.serviceM8ClientUuid,
      },
    });
  } catch (error) {
    next(error);
  }
};
