// backend/services/alertService.js

const pool = require('../config/db');

class AlertService {

  /**
   * Create alert
   */
  async createAlert(
    userId,
    bookingId,
    type,
    message,
    scheduledFor = null
  ) {

    const [result] = await pool.query(

      `INSERT INTO alerts
      (
        user_id,
        booking_id,
        type,
        message,
        scheduled_for
      )
      VALUES (?, ?, ?, ?, ?)`,

      [
        userId,
        bookingId,
        type,
        message,
        scheduledFor
      ]
    );

    return result.insertId;
  }

  /**
   * Send booking confirmation
   */
  async sendBookingConfirmation(
    userId,
    bookingId,
    bookingDetails
  ) {

    const message =
      `Your booking for ${bookingDetails.equipmentName}
on ${bookingDetails.date}
at ${bookingDetails.time}
has been confirmed.
Total: ₹${bookingDetails.totalPrice}`;

    await this.createAlert(
      userId,
      bookingId,
      'booking_confirmation',
      message
    );

    // Mark immediately as sent
    await pool.query(

      `UPDATE alerts
       SET sent_at = NOW()
       WHERE booking_id = ?
       AND type = 'booking_confirmation'`,

      [bookingId]
    );
  }

  /**
   * Schedule reminder alert
   * 1 hour before booking
   */
  async scheduleReminder(
    userId,
    bookingId,
    date,
    time,
    equipmentName
  ) {

    // Booking datetime
    const bookingDateTime =
      new Date(`${date}T${time}`);

    // Reminder time
    const reminderTime =
      new Date(
        bookingDateTime.getTime() -
        60 * 60 * 1000
      );

    const message =
      `Reminder:
Your ${equipmentName} booking
starts in 1 hour at ${time}`;

    await this.createAlert(
      userId,
      bookingId,
      'reminder',
      message,
      reminderTime
    );
  }

  /**
   * Get pending reminders
   */
  async getPendingReminders() {

    const [alerts] = await pool.query(

      `SELECT
          a.*,
          u.email,
          u.phone,
          b.booking_date,
          b.start_time

       FROM alerts a

       JOIN users u
       ON a.user_id = u.id

       LEFT JOIN bookings b
       ON a.booking_id = b.id

       WHERE a.type = 'reminder'
       AND a.sent_at IS NULL
       AND a.scheduled_for <= NOW()
       AND (
            b.status = 'confirmed'
            OR b.status IS NULL
       )`
    );

    return alerts;
  }

  /**
   * Mark alerts as sent
   */
  async markAsSent(alertIds) {

    if (!alertIds.length) return;

    await pool.query(

      `UPDATE alerts
       SET sent_at = NOW()
       WHERE id IN (?)`,

      [alertIds]
    );
  }

  /**
   * Get user alerts
   */
  async getUserAlerts(
    userId,
    unreadOnly = false
  ) {

    let query =
      `SELECT *
       FROM alerts
       WHERE user_id = ?`;

    if (unreadOnly) {

      query +=
        ` AND is_read = FALSE`;
    }

    query +=
      ` ORDER BY created_at DESC
        LIMIT 50`;

    const [alerts] =
      await pool.query(query, [userId]);

    return alerts;
  }

  /**
   * Mark alert as read
   */
  async markAsRead(
    alertId,
    userId
  ) {

    await pool.query(

      `UPDATE alerts
       SET is_read = TRUE
       WHERE id = ?
       AND user_id = ?`,

      [alertId, userId]
    );
  }
}

module.exports = new AlertService();