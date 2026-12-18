/**
 * Notification constants - Single Source of Truth (DRY)
 */

// Aladhan API configuration
export const ALADHAN_CONFIG = {
  BASE_URL: 'https://api.aladhan.com/v1',
  CITY: 'Lahore',
  COUNTRY: 'Pakistan',
  // Method 2 = Islamic Society of North America (ISNA)
  METHOD: 2,
  // School 0 = Standard (Shafi/Maliki/Hanbali) for Asr calculation
  SCHOOL: 0,
};

// Display labels (kept in sync with the API codes above so the UI doesn't lie)
export const CALCULATION_METHOD_LABEL = 'Islamic Society of North America';
export const ASR_SCHOOL_LABEL = 'Standard';
export const TIMEZONE_LABEL = 'GMT+05:00';

// Mapping from Aladhan API response keys to our prayer IDs
// Sunrise is included so we can compute Fajr's qaza window (Fajr expires at Sunrise).
export const API_PRAYER_MAP = {
  Fajr: 'fajr',
  Sunrise: 'sunrise',
  Dhuhr: 'dhuhr',
  Asr: 'asr',
  Maghrib: 'maghrib',
  Isha: 'isha',
};

// Qaza window: each prayer becomes Qaza when this time arrives.
// Isha has no entry — its qaza window crosses midnight; we don't schedule a warning for it today.
export const QAZA_END_BY_PRAYER = {
  fajr: 'sunrise',
  dhuhr: 'asr',
  asr: 'maghrib',
  maghrib: 'isha',
};

// Default reminder offsets in minutes (before prayer time). User can pick multiple.
export const DEFAULT_REMINDER_OFFSETS = [15];

// Minutes before Qaza expiry to fire the qaza warning notification
export const QAZA_REMINDER_OFFSET = 15;

// Notification channel (Android)
export const NOTIFICATION_CHANNEL = {
  id: 'prayer-reminders',
  name: 'Prayer Reminders',
  description: 'Notifications for upcoming prayer times',
  importance: 4, // HIGH
  sound: true,
  vibrate: true,
};

// Prayer-specific notification messages
export const PRAYER_MESSAGES = {
  fajr: {
    title: 'Fajr Prayer Reminder',
    body: 'Fajr prayer time is approaching. Please make wudu.',
    emoji: '🌅',
  },
  dhuhr: {
    title: 'Dhuhr Prayer Reminder',
    body: 'Dhuhr prayer time is approaching.',
    emoji: '☀️',
  },
  asr: {
    title: 'Asr Prayer Reminder',
    body: 'Asr prayer time is approaching.',
    emoji: '🌤️',
  },
  maghrib: {
    title: 'Maghrib Prayer Reminder',
    body: 'Maghrib prayer time is approaching.',
    emoji: '🌅',
  },
  isha: {
    title: 'Isha Prayer Reminder',
    body: 'Isha prayer time is approaching. End your day with good deeds.',
    emoji: '🌙',
  },
};

// Qaza-warning messages (fired QAZA_REMINDER_OFFSET minutes before the qaza window closes)
export const QAZA_MESSAGES = {
  fajr: {
    title: 'Fajr is About to Become Qaza',
    body: 'Only 15 minutes left to pray Fajr before sunrise.',
    emoji: '⚠️',
  },
  dhuhr: {
    title: 'Dhuhr is About to Become Qaza',
    body: 'Only 15 minutes left to pray Dhuhr before Asr begins.',
    emoji: '⚠️',
  },
  asr: {
    title: 'Asr is About to Become Qaza',
    body: 'Only 15 minutes left to pray Asr before Maghrib begins.',
    emoji: '⚠️',
  },
  maghrib: {
    title: 'Maghrib is About to Become Qaza',
    body: 'Only 15 minutes left to pray Maghrib before Isha begins.',
    emoji: '⚠️',
  },
};
