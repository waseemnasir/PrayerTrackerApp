/**
 * Stats Calculator Utility
 * Single Responsibility: Pure functions for calculating prayer statistics
 * DRY: One calculation engine used by all stats screens
 *
 * These are pure functions (no side effects) - easy to test
 */
import { PRAYER_IDS, PRAYER_STATUS, TOTAL_DAILY_PRAYERS } from '../../prayer/constants';

/**
 * Calculate statistics for a given set of date keys and records
 * @param {Object} records - All prayer records from Redux
 * @param {string[]} dateKeys - Array of date keys to calculate for
 * @returns {Object} Calculated statistics
 */
export const calculatePeriodStats = (records, dateKeys) => {
  const totalPossible = dateKeys.length * TOTAL_DAILY_PRAYERS;
  let totalPrayed = 0;
  let totalMissed = 0;
  let totalPending = 0;

  const perPrayer = PRAYER_IDS.reduce((acc, id) => {
    acc[id] = { prayed: 0, missed: 0, pending: 0, total: dateKeys.length };
    return acc;
  }, {});

  const dailyBreakdown = [];

  dateKeys.forEach((dateKey) => {
    const dayRecord = records[dateKey];
    let dayPrayed = 0;
    let dayMissed = 0;

    PRAYER_IDS.forEach((prayerId) => {
      const status = dayRecord ? dayRecord[prayerId] : PRAYER_STATUS.PENDING;

      if (status === PRAYER_STATUS.PRAYED) {
        totalPrayed++;
        dayPrayed++;
        perPrayer[prayerId].prayed++;
      } else if (status === PRAYER_STATUS.MISSED) {
        totalMissed++;
        dayMissed++;
        perPrayer[prayerId].missed++;
      } else {
        totalPending++;
        perPrayer[prayerId].pending++;
      }
    });

    dailyBreakdown.push({
      dateKey,
      prayed: dayPrayed,
      missed: dayMissed,
      pending: TOTAL_DAILY_PRAYERS - dayPrayed - dayMissed,
      percentage: Math.round((dayPrayed / TOTAL_DAILY_PRAYERS) * 100),
    });
  });

  return {
    totalDays: dateKeys.length,
    totalPossible,
    totalPrayed,
    totalMissed,
    totalPending,
    overallPercentage: totalPossible > 0 ? Math.round((totalPrayed / totalPossible) * 100) : 0,
    perPrayer,
    dailyBreakdown,
    streak: calculateStreak(records, dateKeys),
  };
};

/**
 * Calculate the current prayer streak (consecutive days with all prayers prayed)
 */
export const calculateStreak = (records, dateKeys) => {
  let currentStreak = 0;
  const sortedKeys = [...dateKeys].sort().reverse(); // Most recent first

  for (const dateKey of sortedKeys) {
    const dayRecord = records[dateKey];
    if (!dayRecord) break;

    const allPrayed = PRAYER_IDS.every(
      (id) => dayRecord[id] === PRAYER_STATUS.PRAYED
    );

    if (allPrayed) {
      currentStreak++;
    } else {
      break;
    }
  }

  return currentStreak;
};

/**
 * Calculate per-prayer success rate
 */
export const calculatePrayerSuccessRate = (perPrayer) => {
  return PRAYER_IDS.map((id) => {
    const data = perPrayer[id];
    const rate = data.total > 0 ? Math.round((data.prayed / data.total) * 100) : 0;
    return { prayerId: id, rate, ...data };
  });
};
