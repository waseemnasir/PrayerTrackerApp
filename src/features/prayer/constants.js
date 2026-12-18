/**
 * Prayer constants - Single Source of Truth (DRY)
 * All prayer-related constants defined here once
 */

export const PRAYERS = [
  { id: 'fajr', name: 'Fajr', arabicName: 'فجر', icon: 'sunny-outline' },
  { id: 'dhuhr', name: 'Dhuhr', arabicName: 'ظہر', icon: 'sunny' },
  { id: 'asr', name: 'Asr', arabicName: 'عصر', icon: 'partly-sunny-outline' },
  { id: 'maghrib', name: 'Maghrib', arabicName: 'مغرب', icon: 'cloudy-night-outline' },
  { id: 'isha', name: 'Isha', arabicName: 'عشاء', icon: 'moon-outline' },
];

export const PRAYER_IDS = PRAYERS.map((p) => p.id);

export const TOTAL_DAILY_PRAYERS = PRAYERS.length;

export const PRAYER_STATUS = {
  PRAYED: 'prayed',
  MISSED: 'missed',
  PENDING: 'pending',
};

export const getPrayerById = (id) => PRAYERS.find((p) => p.id === id);

export const PERIOD_TYPES = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  ANNUAL: 'annual',
};
