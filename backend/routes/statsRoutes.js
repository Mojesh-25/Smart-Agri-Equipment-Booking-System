// backend/routes/statsRoutes.js
const express = require('express');

const statsController = require('../controllers/statsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All stats routes require authentication
router.use(authMiddleware);

// Farmer statistics
router.get(
  '/farmer',
  roleMiddleware('farmer'),
  statsController.getFarmerStats
);

// Owner statistics
router.get(
  '/owner',
  roleMiddleware('owner', 'admin'),
  statsController.getOwnerStats
);

// Admin statistics
router.get(
  '/admin',
  roleMiddleware('admin'),
  statsController.getAdminStats
);

module.exports = router;