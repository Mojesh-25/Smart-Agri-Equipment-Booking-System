const express = require('express');
const { body } = require('express-validator');

const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// ================= AUTH MIDDLEWARE =================
// All routes below require login
router.use(authMiddleware);
router.post('/check-availability', bookingController.checkAvailability);
// ================= ESTIMATION =================
router.post('/estimate', bookingController.getEstimate);

router.post('/check-availability', bookingController.checkAvailability);

// ================= BOOKING FLOW =================

// Lock slot
router.post(
  '/lock',
  [
    body('equipmentId')
      .isInt()
      .withMessage('Equipment ID is required'),

    body('date')
      .isDate()
      .withMessage('Valid date is required'),

    body('time')
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .withMessage('Valid time is required'),

    body('landSize')
      .isFloat({ gt: 0 })
      .withMessage('Valid land size is required'),

    body('serviceType')
      .isIn(['equipment_only', 'with_driver'])
      .withMessage('Invalid service type')
  ],
  bookingController.lockSlot
);

// Confirm booking
router.post('/:bookingId/confirm', bookingController.confirmBooking);
// Cancel booking
router.post('/:bookingId/cancel', bookingController.cancelBooking);

// ================= USER BOOKINGS =================

// My bookings
router.get('/my-bookings', bookingController.getMyBookings);


router.get('/:id/status', bookingController.getBookingStatus);
// Owner bookings (ONLY owner/admin)
router.get(
  '/owner-bookings',
  roleMiddleware('owner', 'admin'),
  bookingController.getOwnerBookings
);

// ================= ALERTS =================
router.get('/alerts/list', bookingController.getAlerts);

router.put('/alerts/:alertId/read', bookingController.markAlertRead);

// ================= SINGLE BOOKING =================
router.get('/:id', bookingController.getById);

module.exports = router;
//module.exports = bookingController;