/**
 * Widget data layer — runs in the headless widget task handler context,
 * so we can't depend on Redux. Reads the same AsyncStorage keys the app uses.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PRAYERS, PRAYER_IDS } from '../features/prayer/constants';
import { formatTime12h } from '../shared/utils/dateUtils';

const PRAYER_TIMES_CACHE_KEY = '@prayer_times_cache';
const PRAYERS_STATE_KEY = '@prayer_records';

const readJson = async (key) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const todayKey = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

/**
 * Returns:
 * {
 *   prayerTimes: { fajr: { time, hours, minutes }, ... } | null,
 *   todayStatus: { fajr: 'prayed' | 'missed' | 'pending', ... },
 *   nextPrayerId: string | null,
 *   nextPrayerLabel: string,    // e.g. "Asr"
 *   nextPrayerTime12h: string,  // e.g. "4:35 PM"
 * }
 */
export const loadWidgetData = async () => {
  const cache = await readJson(PRAYER_TIMES_CACHE_KEY);
  const prayerTimes = cache?.times ?? null;

  const prayersState = await readJson(PRAYERS_STATE_KEY);
  const todayStatus = prayersState?.[todayKey()] ?? {};

  let nextPrayerId = null;
  if (prayerTimes) {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    for (const id of PRAYER_IDS) {
      const t = prayerTimes[id];
      if (!t) continue;
      const m = t.hours * 60 + t.minutes;
      if (m > currentMinutes) {
        nextPrayerId = id;
        break;
      }
    }
  }

  const nextPrayer = nextPrayerId ? PRAYERS.find((p) => p.id === nextPrayerId) : null;
  const nextPrayerLabel = nextPrayer ? nextPrayer.name : 'All done for today';
  const nextPrayerTime12h =
    nextPrayer && prayerTimes ? formatTime12h(prayerTimes[nextPrayerId].time) : '—';

  return {
    prayerTimes,
    todayStatus,
    nextPrayerId,
    nextPrayerLabel,
    nextPrayerTime12h,
  };
};
