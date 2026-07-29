const { validationResult } = require('express-validator');
const pool = require('../config/db');
const slotLockService = require('../services/slotLockService');
const pricingService = require('../services/pricingService');
const estimationService = require('../services/estimationService');
const alertService = require('../services/alertService');

const bookingController = {

  // ---------------- GET BY ID ----------------
  getById: async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT b.*, e.name AS equipment_name
         FROM bookings b
         JOIN equipment e ON b.equipment_id = e.id
         WHERE b.id = ?`,
        [req.params.id]
      );

      if (!rows.length) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      res.json({
        success: true,
        data: rows[0]
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: 'Fetch failed'
      });
    }
  },

  // ---------------- ESTIMATE ----------------
  getEstimate: async (req, res) => {
    try {
      const { equipmentId, landSize, date, time, withDriver } = req.body;

      const [equipment] = await pool.query(
        `SELECT base_price, speed_per_acre, name FROM equipment WHERE id = ?`,
        [equipmentId]
      );

      if (!equipment.length) {
        return res.status(404).json({
          success: false,
          message: 'Equipment not found'
        });
      }

      const eq = equipment[0];

      const hours = estimationService.calculateHours(landSize, eq.speed_per_acre);
      const endTime = estimationService.calculateEndTime(time, hours);

      const pricing = pricingService.calculatePrice(
        eq.base_price,
        hours,
        date,
        time,
        withDriver
      );

      res.json({
        success: true,
        data: {
          equipmentName: eq.name,
          landSize,
          estimatedHours: hours,
          startTime: time,
          endTime,
          ...pricing
        }
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: 'Estimate failed'
      });
    }
  },

  checkAvailability: async (req, res) => {
    try {
      const { equipmentId, date, startTime, endTime } = req.body;

      const available = await slotLockService.isSlotAvailable(
        equipmentId,
        date,
        startTime,
        endTime
      );

      res.json({
        success: true,
        data: { available }
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: 'Availability check failed'
      });
    }
  },

  lockSlot: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { equipmentId, date, time, landSize, serviceType, driverId } = req.body;

      const [equipment] = await pool.query(
        `SELECT base_price, speed_per_acre, name
         FROM equipment
         WHERE id = ? AND is_available = 1`,
        [equipmentId]
      );

      if (!equipment.length) {
        return res.status(404).json({
          success: false,
          message: 'Equipment not available'
        });
      }

      const eq = equipment[0];
      const withDriver = serviceType === 'with_driver';

      const hours = estimationService.calculateHours(landSize, eq.speed_per_acre);
      const endTime = estimationService.calculateEndTime(time, hours);

      const pricing = pricingService.calculatePrice(
        eq.base_price,
        hours,
        date,
        time,
        withDriver
      );

      const lock = await slotLockService.lockSlot(
        req.user.id,
        equipmentId,
        {
          date,
          startTime: time,
          endTime,
          landSize,
          estimatedHours: hours,
          basePrice: eq.base_price,
          surgeMultiplier: pricing.surgeMultiplier,
          totalPrice: pricing.totalPrice,
          serviceType,
          driverId: withDriver ? driverId : null
        }
      );

      res.json({
        success: true,
        message: `Slot locked for ${lock.expiresInMinutes} minutes`,
        data: lock
      });

    } catch (err) {
      console.error(err);
      res.status(400).json({
        success: false,
        message: err.message || 'Lock failed'
      });
    }
  },

  confirmBooking: async (req, res) => {
  try {
    const { bookingId } = req.params;

    // Step 1: confirm slot logic
    await slotLockService.confirmBooking(bookingId, req.user.id);

    // Step 2: update DB
    await pool.query(
      `UPDATE bookings SET status = 'confirmed' WHERE id = ?`,
      [bookingId]
    );

    // Step 3: return updated booking (recommended)
    const [rows] = await pool.query(
      `SELECT * FROM bookings WHERE id = ?`,
      [bookingId]
    );

    res.json({
      success: true,
      message: 'Booking confirmed',
      data: rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: err.message || 'Confirm failed'
    });
  }
},

  cancelBooking: async (req, res) => {
    try {
      const { bookingId } = req.params;

      await pool.query(
        `UPDATE bookings SET status='cancelled' WHERE id=? AND user_id=?`,
        [bookingId, req.user.id]
      );

      res.json({
        success: true,
        message: 'Cancelled successfully'
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: 'Cancel failed'
      });
    }
  },

  getMyBookings: async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT b.*, e.name AS equipment_name
         FROM bookings b
         JOIN equipment e ON b.equipment_id = e.id
         WHERE b.user_id = ?`,
        [req.user.id]
      );

      res.json({ success: true, data: rows });

    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false });
    }
  },
  async getBookingStatus(req, res) {
 const [rows] = await pool.query(
  `SELECT id, status, start_time, end_time, total_price
   FROM bookings
   WHERE id = ? AND user_id = ?`,
  [req.params.id, req.user.id]
);

  if (!rows.length) {
    return res.status(404).json({ success: false });
  }

  res.json({
    success: true,
    data: rows[0]
  });
},

  getOwnerBookings: async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT b.*, e.name AS equipment_name, u.name AS farmer_name
         FROM bookings b
         JOIN equipment e ON b.equipment_id = e.id
         JOIN users u ON b.user_id = u.id
         WHERE e.owner_id = ?
         ORDER BY b.booking_date DESC`,
        [req.user.id]
      );

      res.json({ success: true, data: rows });

    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch owner bookings'
      });
    }
  },

  getAlerts: async (req, res) => {
    try {
      const data = await alertService.getUserAlerts(req.user.id);
      res.json({ success: true, data });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  },

  markAlertRead: async (req, res) => {
    try {
      await alertService.markAsRead(req.params.alertId, req.user.id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  }
};

module.exports = bookingController;