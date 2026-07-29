// backend/services/pricingService.js

class PricingService {

  constructor() {

    // Surge pricing configuration
    this.surgeConfig = {
      morningPeak: {
        start: 6,
        end: 10,
        multiplier: 1.20 // +20%
      },

      weekendSurge: {
        multiplier: 1.10 // +10%
      }
    };

    // Driver fee percentage
    this.driverFeePercentage = 0.30;
  }

  /**
   * Check if time falls within morning peak hours
   * @param {string} time - HH:MM format
   * @returns {boolean}
   */
  isMorningPeak(time) {

    const hour = parseInt(time.split(':')[0], 10);

    return (
      hour >= this.surgeConfig.morningPeak.start &&
      hour < this.surgeConfig.morningPeak.end
    );
  }

  /**
   * Check if date is weekend
   * @param {string} dateStr
   * @returns {boolean}
   */
  isWeekend(dateStr) {

    const date = new Date(dateStr);

    const day = date.getDay();

    return day === 0 || day === 6;
  }

  /**
   * Calculate surge multiplier
   * @param {string} date
   * @param {string} time
   * @returns {object}
   */
  calculateSurgeMultiplier(date, time) {

    let multiplier = 1.0;

    const factors = [];

    // Morning peak pricing
    if (this.isMorningPeak(time)) {

      multiplier *= this.surgeConfig.morningPeak.multiplier;

      factors.push('Morning peak (+20%)');
    }

    // Weekend pricing
    if (this.isWeekend(date)) {

      multiplier *= this.surgeConfig.weekendSurge.multiplier;

      factors.push('Weekend (+10%)');
    }

    return {
      multiplier: Number(multiplier.toFixed(2)),
      factors
    };
  }

  /**
   * Calculate total booking price
   * @param {number} basePrice
   * @param {number} hours
   * @param {string} date
   * @param {string} time
   * @param {boolean} withDriver
   * @returns {object}
   */
  calculatePrice(
    basePrice,
    hours,
    date,
    time,
    withDriver = false
  ) {

    // Validation
    if (
      isNaN(basePrice) ||
      isNaN(hours) ||
      basePrice <= 0 ||
      hours <= 0
    ) {
      throw new Error('Invalid pricing parameters');
    }

    const { multiplier, factors } =
      this.calculateSurgeMultiplier(date, time);

    // Base subtotal
    const subtotal = basePrice * hours;

    // Driver fee
    let driverFee = 0;

    if (withDriver) {

      driverFee =
        basePrice *
        this.driverFeePercentage *
        hours;

      factors.push('Driver service (+30%)');
    }

    // Total before surge
    const totalBeforeSurge = subtotal + driverFee;

    // Final total
    const totalPrice =
      totalBeforeSurge * multiplier;

    return {

      basePrice,

      hours,

      subtotal: Number(subtotal.toFixed(2)),

      driverFee: Number(driverFee.toFixed(2)),

      surgeMultiplier: multiplier,

      surgeFactors: factors,

      totalBeforeSurge: Number(
        totalBeforeSurge.toFixed(2)
      ),

      totalPrice: Number(
        totalPrice.toFixed(2)
      )
    };
  }
}

module.exports = new PricingService();