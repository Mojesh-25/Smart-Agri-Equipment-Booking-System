class EstimationService {

  calculateHours(landSize, speedPerAcre) {

    if (!landSize || !speedPerAcre || speedPerAcre <= 0) {
      throw new Error('Invalid parameters for time estimation');
    }

    const hours = landSize / speedPerAcre;

    return Math.ceil(hours * 2) / 2;
  }

  calculateEndTime(startTime, hours) {

    const [startHour, startMinute] = startTime
      .split(':')
      .map(Number);

    const totalMinutes =
      startHour * 60 +
      startMinute +
      hours * 60;

    const endHour = Math.floor(totalMinutes / 60) % 24;
    const endMinute = totalMinutes % 60;

    return `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;
  }
}

module.exports = new EstimationService();