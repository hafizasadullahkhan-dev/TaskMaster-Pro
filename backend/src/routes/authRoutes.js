import express from 'express';
import rateLimit from 'express-rate-limit';
import { check } from 'express-validator';
import {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';

const router = express.Router();

// Validation Rules
const registerValidation = [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Please enter a password with 6 or more characters').isLength({
    min: 6,
  }),
];

const loginValidation = [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists(),
];

const forgotPasswordValidation = [
  check('email', 'Please include a valid email').isEmail(),
];

const resetPasswordValidation = [
  check('token', 'Reset token is required').not().isEmpty(),
  check('password', 'Password must be at least 6 characters').isLength({
    min: 6,
  }),
];

// 🔒 Rate Limiters (Security)
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      status: 'fail',
      message:
        'Too many password reset requests from this IP. Please try again after 15 minutes.',
    });
  },
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      status: 'fail',
      message:
        'Too many password reset attempts. Please try again after 15 minutes.',
    });
  },
});

// Routes
router.post('/register', registerValidation, registerUser);
router.post('/login', loginValidation, loginUser);
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  forgotPasswordValidation,
  forgotPassword
);
router.post(
  '/reset-password',
  resetPasswordLimiter,
  resetPasswordValidation,
  resetPassword
);

export default router;