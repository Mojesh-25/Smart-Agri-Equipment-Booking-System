// backend/controllers/statsController.js

const pool = require('../config/db');

const statsController = {

  // Get farmer dashboard stats
  async getFarmerStats(req, res) {
    try {

      // Farmer stats
      const [stats] = await pool.query(
        `SELECT *
         FROM farmer_stats
         WHERE user_id = ?`,
        [req.user.id]
      );

      // Default stats if no data
      if (stats.length === 0) {
        return res.json({
          success: true,
          data: {
            total_bookings: 0,
            total_spent: 0,
            total_hours: 0,
            last_booking_date: null,
            bookingsByType: []
          }
        });
      }

      // Booking summary by equipment type
      const [recentBookings] = await pool.query(
        `SELECT
            e.type,
            COUNT(*) AS count,
            SUM(b.total_price) AS total
         FROM bookings b
         JOIN equipment e
         ON b.equipment_id = e.id
         WHERE b.user_id = ?
         AND b.status IN ('confirmed', 'completed')
         GROUP BY e.type`,
        [req.user.id]
      );

      res.json({
        success: true,
        data: {
          ...stats[0],
          bookingsByType: recentBookings
        }
      });

    } catch (error) {
      console.error(
        'Get farmer stats error:',
        error.message
      );

      res.status(500).json({
        success: false,
        message: 'Failed to fetch farmer stats'
      });
    }
  },

  // Get owner dashboard stats
  async getOwnerStats(req, res) {
    try {

      // Equipment count
      const [equipmentCount] = await pool.query(
        `SELECT COUNT(*) AS total
         FROM equipment
         WHERE owner_id = ?`,
        [req.user.id]
      );

      // Driver count
      const [driverCount] = await pool.query(
        `SELECT COUNT(*) AS total
         FROM drivers
         WHERE owner_id = ?`,
        [req.user.id]
      );

      // Booking statistics
      const [bookingStats] = await pool.query(
        `SELECT
            COUNT(*) AS total_bookings,

            SUM(
              CASE
                WHEN b.status = 'confirmed'
                THEN 1
                ELSE 0
              END
            ) AS confirmed_bookings,

            SUM(
              CASE
                WHEN b.status = 'completed'
                THEN 1
                ELSE 0
              END
            ) AS completed_bookings,

            SUM(
              CASE
                WHEN b.status IN ('confirmed', 'completed')
                THEN b.total_price
                ELSE 0
              END
            ) AS total_revenue

         FROM bookings b
         JOIN equipment e
         ON b.equipment_id = e.id

         WHERE e.owner_id = ?`,
        [req.user.id]
      );

      // Revenue by equipment type
      const [revenueByType] = await pool.query(
        `SELECT
            e.type,
            SUM(b.total_price) AS revenue,
            COUNT(*) AS bookings

         FROM bookings b
         JOIN equipment e
         ON b.equipment_id = e.id

         WHERE e.owner_id = ?
         AND b.status IN ('confirmed', 'completed')

         GROUP BY e.type`,
        [req.user.id]
      );

      // Upcoming bookings
      const [upcomingBookings] = await pool.query(
        `SELECT
            b.*,
            e.name AS equipment_name,
            u.name AS farmer_name

         FROM bookings b

         JOIN equipment e
         ON b.equipment_id = e.id

         JOIN users u
         ON b.user_id = u.id

         WHERE e.owner_id = ?
         AND b.status = 'confirmed'
         AND b.booking_date >= CURDATE()

         ORDER BY b.booking_date,
                  b.start_time

         LIMIT 10`,
        [req.user.id]
      );

      res.json({
        success: true,
        data: {
          totalEquipment: equipmentCount[0].total,
          totalDrivers: driverCount[0].total,
          ...bookingStats[0],
          revenueByType,
          upcomingBookings
        }
      });

    } catch (error) {
      console.error(
        'Get owner stats error:',
        error.message
      );

      res.status(500).json({
        success: false,
        message: 'Failed to fetch owner stats'
      });
    }
  },

  // Get admin dashboard stats
  async getAdminStats(req, res) {
    try {

      // User counts by role
      const [userCounts] = await pool.query(
        `SELECT role, COUNT(*) AS count
         FROM users
         GROUP BY role`
      );

      // Booking statistics
      const [bookingStats] = await pool.query(
        `SELECT

            COUNT(*) AS total_bookings,

            SUM(
              CASE
                WHEN status IN ('confirmed', 'completed')
                THEN total_price
                ELSE 0
              END
            ) AS total_revenue,

            SUM(
              CASE
                WHEN status = 'confirmed'
                THEN 1
                ELSE 0
              END
            ) AS active_bookings,

            SUM(
              CASE
                WHEN status = 'cancelled'
                THEN 1
                ELSE 0
              END
            ) AS cancelled_bookings

         FROM bookings`
      );

      // Equipment count by type
      const [equipmentCounts] = await pool.query(
        `SELECT
            type,
            COUNT(*) AS count
         FROM equipment
         GROUP BY type`
      );

      // Recent bookings
      const [recentBookings] = await pool.query(
        `SELECT
            b.*,
            e.name AS equipment_name,
            u.name AS farmer_name

         FROM bookings b

         JOIN equipment e
         ON b.equipment_id = e.id

         JOIN users u
         ON b.user_id = u.id

         ORDER BY b.created_at DESC

         LIMIT 20`
      );

      res.json({
        success: true,
        data: {
          userCounts: userCounts.reduce((acc, item) => {
            acc[item.role] = item.count;
            return acc;
          }, {}),

          ...bookingStats[0],

          equipmentCounts,
          recentBookings
        }
      });

    } catch (error) {
      console.error(
        'Get admin stats error:',
        error.message
      );

      res.status(500).json({
        success: false,
        message: 'Failed to fetch admin stats'
      });
    }
  }
};

module.exports = statsController;