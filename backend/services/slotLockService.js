const pool = require('../config/db');

class SlotLockService {
  constructor() {
    this.lockDurationMinutes =
      parseInt(process.env.SLOT_LOCK_MINUTES, 10) || 5;
  }

  // ---------------- CHECK AVAILABILITY ----------------
  async isSlotAvailable(equipmentId, date, startTime, endTime) {
    const [rows] = await pool.query(
      `SELECT id
       FROM bookings
       WHERE equipment_id = ?
       AND booking_date = ?
       AND status IN ('locked', 'confirmed')
       AND (
         (start_time < ? AND end_time > ?)
         OR (start_time < ? AND end_time > ?)
         OR (start_time >= ? AND end_time <= ?)
       )
       AND (locked_until IS NULL OR locked_until > NOW())`,
      [
        equipmentId,
        date,
        endTime, startTime,
        endTime, startTime,
        startTime, endTime
      ]
    );

    return rows.length === 0;
  }

  // ---------------- LOCK SLOT ----------------
  async lockSlot(userId, equipmentId, data) {
    const {
      date,
      startTime,
      endTime,
      landSize,
      estimatedHours,
      basePrice,
      surgeMultiplier,
      totalPrice,
      serviceType,
      driverId
    } = data;

    const available = await this.isSlotAvailable(
      equipmentId,
      date,
      startTime,
      endTime
    );

    if (!available) {
      throw new Error('Slot already booked or locked');
    }

    const lockedUntil = new Date();
    lockedUntil.setMinutes(
      lockedUntil.getMinutes() + this.lockDurationMinutes
    );

    const [result] = await pool.query(
      `INSERT INTO bookings (
        user_id,
        equipment_id,
        driver_id,
        booking_date,
        start_time,
        end_time,
        land_size,
        estimated_hours,
        base_price,
        surge_multiplier,
        total_price,
        service_type,
        status,
        locked_until
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'locked', ?)`,
      [
        userId,
        equipmentId,
        driverId || null,
        date,
        startTime,
        endTime,
        landSize,
        estimatedHours,
        basePrice,
        surgeMultiplier,
        totalPrice,
        serviceType,
        lockedUntil
      ]
    );

    return {
      bookingId: result.insertId,
      lockedUntil,
      expiresInMinutes: this.lockDurationMinutes
    };
  }

  // ---------------- CONFIRM BOOKING ----------------
  async confirmBooking(bookingId, userId) {
    const [rows] = await pool.query(
      `SELECT *
       FROM bookings
       WHERE id = ?
       AND user_id = ?
       AND status = 'locked'
       AND locked_until > NOW()`,
      [bookingId, userId]
    );

    if (!rows.length) {
      throw new Error('Booking expired or not found');
    }

    const booking = rows[0];

    await pool.query(
      `UPDATE bookings
       SET status = 'confirmed',
           locked_until = NULL
       WHERE id = ?`,
      [bookingId]
    );

    await this.updateFarmerStats(
      userId,
      booking.total_price,
      booking.estimated_hours
    );

    return true;
  }

  // ---------------- RELEASE EXPIRED ----------------
  async releaseExpiredLocks() {
    const [result] = await pool.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE status = 'locked'
       AND locked_until < NOW()`
    );

    return result.affectedRows;
  }

  // ---------------- STATS ----------------
  async updateFarmerStats(userId, amount, hours) {
    await pool.query(
      `INSERT INTO farmer_stats (
        user_id,
        total_bookings,
        total_spent,
        total_hours,
        last_booking_date
      )
      VALUES (?, 1, ?, ?, CURDATE())
      ON DUPLICATE KEY UPDATE
        total_bookings = total_bookings + 1,
        total_spent = total_spent + VALUES(total_spent),
        total_hours = total_hours + VALUES(total_hours),
        last_booking_date = CURDATE()`,
      [userId, amount, hours]
    );
  }
}

module.exports = new SlotLockService();