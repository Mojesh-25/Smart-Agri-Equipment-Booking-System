// backend/routes/equipmentRoutes.js
const express = require('express');
const { body } = require('express-validator');
const equipmentController = require('../controllers/equipmentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// ================= PUBLIC ROUTES =================

// Get all equipment
router.get('/', equipmentController.getAll);

// ================= OWNER ROUTES =================

// Get owner's equipment
router.get(
  '/owner/my-equipment',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  equipmentController.getMyEquipment
);

// Create equipment
router.post(
  '/',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required'),

    body('type')
      .isIn(['tractor', 'harvester', 'cultivator', 'sprayer'])
      .withMessage('Invalid equipment type'),

    body('base_price')
      .isFloat({ gt: 0 })
      .withMessage('Valid base price is required'),

    body('latitude')
      .isFloat()
      .withMessage('Valid latitude is required'),

    body('longitude')
      .isFloat()
      .withMessage('Valid longitude is required'),

    body('speed_per_acre')
      .isFloat({ gt: 0 })
      .withMessage('Valid speed per acre is required')
  ],
  equipmentController.create
);

// Update equipment
router.put(
  '/:id',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  equipmentController.update
);

// Delete equipment
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware('owner', 'admin'),
  equipmentController.delete
);

// Get single equipment
router.get('/:id', equipmentController.getById);

module.exports = router;