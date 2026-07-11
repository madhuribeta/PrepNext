/**
 * Auth Routes
 * 
 * POST /api/auth/register - Register a new user
 * POST /api/auth/login    - Login user
 * GET  /api/auth/me       - Get current user profile (protected)
 */

const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ---------------------
// Validation Rules
// ---------------------

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters.')
];

const loginValidation = [
  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
  body().custom((value) => {
    if (!value.email && !value.rollNumber) {
      throw new Error('Either Email or Roll Number is required.');
    }
    if (value.email) {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(value.email)) {
        throw new Error('Please provide a valid email address.');
      }
    }
    return true;
  })
];

// ---------------------
// Routes
// ---------------------

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);

module.exports = router;
