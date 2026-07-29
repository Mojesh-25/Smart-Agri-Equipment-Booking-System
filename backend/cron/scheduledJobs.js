// backend/cron/scheduledJobs.js
const cron = require('node-cron');

const slotLockService = require('../services/slotLockService');
const alertService = require('../services/alertService');
const pool = require('../config/db');

// ==========================================
// Release expired slot locks every minute
// ==========================================

cron.schedule('* * * * *', async () => {
  try {
    const released = await slotLockService.releaseExpiredLocks();

    if (released > 0) {
      console.log(`Released ${released} expired slot lock(s)`);
    }
  } catch (error) {
    console.error('Error releasing expired locks:', error.message);
  }
});

// ==========================================
// Send pending reminders every minute
// ==========================================

cron.schedule('* * * * *', async () => {
  try {
    const pendingReminders = await alertService.getPendingReminders();

    if (pendingReminders.length > 0) {
      console.log(`Sending ${pendingReminders.length} reminder(s)`);

      // Replace with SMS/email integration in production
      pendingReminders.forEach(reminder => {
        console.log(
          `Reminder to User ${reminder.user_id}: ${reminder.message}`
        );
      });

      // Mark reminders as sent
      const alertIds = pendingReminders.map(reminder => reminder.id);

      await alertService.markAsSent(alertIds);
    }
  } catch (error) {
    console.error('Error sending reminders:', error.message);
  }
});

// ==========================================
// Update completed bookings daily at midnight
// ==========================================

cron.schedule('0 0 * * *', async () => {
  try {
    // Mark completed bookings
    const [result] = await pool.query(
      `UPDATE bookings
       SET status = 'completed'
       WHERE status = 'confirmed'
       AND TIMESTAMP(booking_date, end_time) < NOW()`
    );

    if (result.affectedRows > 0) {
      console.log(
        `Marked ${result.affectedRows} booking(s) as completed`
      );
    }

    // Release drivers
    await pool.query(
      `UPDATE drivers d
       JOIN bookings b ON d.id = b.driver_id
       SET d.status = 'available'
       WHERE b.status = 'completed'
       AND d.status = 'on_duty'`
    );

  } catch (error) {
    console.error(
      'Error updating completed bookings:',
      error.message
    );
  }
});

console.log('Scheduled jobs initialized');