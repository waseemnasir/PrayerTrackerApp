/**
 * useStats Custom Hook
 * Single Responsibility: Provides computed stats for any period
 * DRY: Single hook used by all stats screens
 * Dependency Inversion: Depends on abstract date utilities
 */
import { useMemo } from 'react';
import { useAppSelector } from '../../../app/hooks';
import { selectAllRecords } from '../../prayer/slices/prayerSlice';
import { calculatePeriodStats, calculatePrayerSuccessRate } from '../utils/statsCalculator';
import {
  getCurrentWeekDates,
  getCurrentMonthDates,
  getCurrentYearDates,
  getWeekDates,
  getMonthDates,
} from '../../../shared/utils/dateUtils';
import { PERIOD_TYPES } from '../../prayer/constants';

/**
 * Hook to get stats for a specific period
 * @param {string} periodType - 'daily' | 'weekly' | 'monthly' | 'annual'
 * @param {Object} options - Additional options like offset, specific month/year
 */
const useStats = (periodType, options = {}) => {
  const records = useAppSelector(selectAllRecords);

  const dateKeys = useMemo(() => {
    switch (periodType) {
      case PERIOD_TYPES.WEEKLY:
        return getWeekDates(options.weekOffset || 0);

      case PERIOD_TYPES.MONTHLY:
        if (options.year !== undefined && options.month !== undefined) {
          return getMonthDates(options.year, options.month);
        }
        return getCurrentMonthDates();

      case PERIOD_TYPES.ANNUAL:
        return getCurrentYearDates();

      default:
        return getCurrentWeekDates();
    }
  }, [periodType, options.weekOffset, options.year, options.month]);

  const stats = useMemo(
    () => calculatePeriodStats(records, dateKeys),
    [records, dateKeys]
  );

  const successRates = useMemo(
    () => calculatePrayerSuccessRate(stats.perPrayer),
    [stats.perPrayer]
  );

  return {
    stats,
    successRates,
    dateKeys,
  };
};

export default useStats;
