import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js';
import { registerValidation } from '../requests/auth/registerRequest.js';
import { loginValidation } from '../requests/auth/loginRequest.js';

const router = express.Router();

/**
 * @module AuthRoutes
 * @description Defines authentication routes for user registration and login.
 */

/**
 * @route POST /api/auth/register
 * @description Registers a new user with input validation
 * @access Public
 */
router.post('/auth/register', registerValidation, registerUser);

/**
 * @route POST /api/auth/login
 * @description Authenticates user login with input validation
 * @access Public
 */
router.post('/auth/login', loginValidation, loginUser);

export default router;
