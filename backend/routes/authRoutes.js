// backend/routes/authRoutes.js

const express = require('express');
const { body } = require('express-validator');

const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Register
router.post(
  '/register',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required'),

    body('email')
      .isEmail()
      .withMessage('Valid email is required'),

    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),

    body('role')
      .optional()
      .isIn(['farmer', 'owner'])
      .withMessage('Invalid role'),

    body('phone')
      .optional()
      .isLength({ min: 10, max: 15 })
      .withMessage('Phone number must be valid')
  ],
  authController.register
);

// Login
router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .withMessage('Valid email is required'),

    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],
  authController.login
);

// Get current user
router.get(
  '/me',
  authMiddleware,
  authController.getMe
);

// Update profile
router.put(
  '/profile',
  authMiddleware,
  authController.updateProfile
);

module.exports = router;