/**
 * Aladhan Prayer Times API Service
 * Single Responsibility: Fetches prayer times from Aladhan API
 * DRY: One service handles all API communication
 */
import { ALADHAN_CONFIG, API_PRAYER_MAP } from '../constants';
import { StorageService } from '../../../shared/utils/storageUtils';
import { getTodayKey } from '../../../shared/utils/dateUtils';

const CACHE_KEY = '@prayer_times_cache';

/**
 * Parse time string "HH:mm (PKT)" to { hours, minutes }
 */
const parseTimeString = (timeStr) => {
  // Aladhan returns times like "05:23 (PKT)" - we need just HH:mm
  const cleanTime = timeStr.replace(/\s*\(.*\)/, '').trim();
  const [hours, minutes] = cleanTime.split(':').map(Number);
  return { hours, minutes };
};

/**
 * Fetch today's prayer times from Aladhan API
 */
export const fetchPrayerTimes = async () => {
  try {
    // Check cache first (avoid unnecessary API calls - performance)
    const cached = await getCachedTimes();
    if (cached && cached.dateKey === getTodayKey()) {
      return { success: true, data: cached.times, fromCache: true };
    }

    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    const url = `${ALADHAN_CONFIG.BASE_URL}/timingsByCity/${day}-${month}-${year}?city=${ALADHAN_CONFIG.CITY}&country=${ALADHAN_CONFIG.COUNTRY}&method=${ALADHAN_CONFIG.METHOD}&school=${ALADHAN_CONFIG.SCHOOL}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const json = await response.json();

    if (json.code !== 200 || !json.data?.timings) {
      throw new Error('Invalid API response');
    }

    const timings = json.data.timings;

    // Map API response to our prayer structure
    const prayerTimes = {};
    Object.entries(API_PRAYER_MAP).forEach(([apiKey, prayerId]) => {
      const parsed = parseTimeString(timings[apiKey]);
      prayerTimes[prayerId] = {
        time: timings[apiKey].replace(/\s*\(.*\)/, '').trim(),
        hours: parsed.hours,
        minutes: parsed.minutes,
      };
    });

    // Cache the result
    await cacheTimes(prayerTimes);

    return { success: true, data: prayerTimes, fromCache: false };
  } catch (error) {
    console.error('Failed to fetch prayer times:', error);

    // Fallback to cache even if stale
    const cached = await getCachedTimes();
    if (cached) {
      return { success: true, data: cached.times, fromCache: true, stale: true };
    }

    return { success: false, error: error.message };
  }
};

/**
 * Fetch monthly prayer times (for pre-scheduling notifications)
 */
export const fetchMonthlyPrayerTimes = async (month, year) => {
  try {
    const url = `${ALADHAN_CONFIG.BASE_URL}/calendarByCity/${month}/${year}?city=${ALADHAN_CONFIG.CITY}&country=${ALADHAN_CONFIG.COUNTRY}&method=${ALADHAN_CONFIG.METHOD}&school=${ALADHAN_CONFIG.SCHOOL}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`API error: ${response.status}`);

    const json = await response.json();
    if (json.code !== 200 || !json.data) throw new Error('Invalid response');

    const monthData = json.data.map((dayData) => {
      const timings = dayData.timings;
      const dateStr = dayData.date.gregorian.date; // DD-MM-YYYY
      const [dd, mm, yyyy] = dateStr.split('-');
      const dateKey = `${yyyy}-${mm}-${dd}`;

      const times = {};
      Object.entries(API_PRAYER_MAP).forEach(([apiKey, prayerId]) => {
        const parsed = parseTimeString(timings[apiKey]);
        times[prayerId] = {
          time: timings[apiKey].replace(/\s*\(.*\)/, '').trim(),
          hours: parsed.hours,
          minutes: parsed.minutes,
        };
      });

      return { dateKey, times };
    });

    return { success: true, data: monthData };
  } catch (error) {
    console.error('Failed to fetch monthly prayer times:', error);
    return { success: false, error: error.message };
  }
};

// ---- Cache helpers (DRY - internal) ----

const getCachedTimes = async () => {
  return StorageService.getItem(CACHE_KEY);
};

const cacheTimes = async (times) => {
  await StorageService.setItem(CACHE_KEY, {
    dateKey: getTodayKey(),
    times,
    cachedAt: new Date().toISOString(),
  });
};
