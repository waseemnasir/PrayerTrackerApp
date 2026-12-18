/**
 * Date utility functions following DRY principle.
 * Single source of truth for all date operations across the app.
 */

const DAYS_IN_WEEK = 7;

/**
 * Convert a 24-hour "HH:MM" or "HH:MM:SS" string to 12-hour "h:MM AM/PM".
 * Returns the original input if it can't be parsed.
 */
export const formatTime12h = (time24) => {
  if (!time24 || typeof time24 !== 'string') return time24;
  const match = time24.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return time24;
  const hours24 = parseInt(match[1], 10);
  const minutes = match[2];
  if (Number.isNaN(hours24)) return time24;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes} ${period}`;
};

/**
 * Get today's date as YYYY-MM-DD string
 */
export const getTodayKey = () => {
  return formatDateKey(new Date());
};

/**
 * Format a Date object to YYYY-MM-DD string
 */
export const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Parse a YYYY-MM-DD string to Date object
 */
export const parseDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Get display-friendly date string
 */
export const formatDisplayDate = (dateKey) => {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Get short display date
 */
export const formatShortDate = (dateKey) => {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get array of date keys for a date range
 */
export const getDateRange = (startDate, endDate) => {
  const dates = [];
  const current = new Date(startDate);
  const end = new Date(endDate);

  while (current <= end) {
    dates.push(formatDateKey(current));
    current.setDate(current.getDate() + 1);
  }

  return dates;
};

/**
 * Get all date keys for the current week (Saturday to Friday)
 */
export const getCurrentWeekDates = () => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 6=Sat
  const saturday = new Date(today);
  // Go back to Saturday
  const daysToSaturday = dayOfWeek === 6 ? 0 : dayOfWeek + 1;
  saturday.setDate(today.getDate() - daysToSaturday);

  const friday = new Date(saturday);
  friday.setDate(saturday.getDate() + 6);

  return getDateRange(saturday, friday);
};

/**
 * Get all date keys for the current month
 */
export const getCurrentMonthDates = () => {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return getDateRange(firstDay, lastDay);
};

/**
 * Get all date keys for the current year
 */
export const getCurrentYearDates = () => {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), 0, 1);
  const lastDay = new Date(today.getFullYear(), 11, 31);
  return getDateRange(firstDay, lastDay);
};

/**
 * Get week number of the year for a date
 */
export const getWeekNumber = (dateKey) => {
  const date = parseDateKey(dateKey);
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / DAYS_IN_WEEK);
};

/**
 * Get month name from date key
 */
export const getMonthName = (dateKey) => {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

/**
 * Get day name from date key
 */
export const getDayName = (dateKey) => {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

/**
 * Check if a date key is today
 */
export const isToday = (dateKey) => {
  return dateKey === getTodayKey();
};

/**
 * Get dates for a specific week offset (0 = current, -1 = last week, etc.)
 */
export const getWeekDates = (weekOffset = 0) => {
  const today = new Date();
  today.setDate(today.getDate() + weekOffset * DAYS_IN_WEEK);
  const dayOfWeek = today.getDay();
  const saturday = new Date(today);
  const daysToSaturday = dayOfWeek === 6 ? 0 : dayOfWeek + 1;
  saturday.setDate(today.getDate() - daysToSaturday);

  const friday = new Date(saturday);
  friday.setDate(saturday.getDate() + 6);

  return getDateRange(saturday, friday);
};

/**
 * Get dates for a specific month (0-indexed, with year)
 */
export const getMonthDates = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  return getDateRange(firstDay, lastDay);
};
