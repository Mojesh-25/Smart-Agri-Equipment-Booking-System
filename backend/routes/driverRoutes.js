// backend/routes/driverRoutes.js
const express = require('express');
const { body } = require('express-validator');

const driverController = require('../controllers/driverController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// ================= AVAILABLE DRIVERS =================

// Get available drivers for equipment
router.get(
  '/available/:equipmentId',
  authMiddleware,
  driverController.getAvailableDrivers
);

// ================= OWNER ROUTES =================

// Get my drivers
router.get(
  '/my-drivers',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  driverController.getMyDrivers
);

// Add driver
router.post(
  '/',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required'),

    body('phone')
      .trim()
      .notEmpty()
      .withMessage('Phone is required'),

    body('experience_years')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Invalid experience'),

    body('license_number')
      .optional()
      .trim()
  ],
  driverController.create
);

// Update driver
router.put(
  '/:id',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  driverController.update
);

// Delete driver
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  driverController.delete
);

module.exports = router;