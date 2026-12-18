/**
 * Notification Redux Slice
 * Single Responsibility: Manages prayer times + notification state
 *
 * State Shape:
 * {
 *   prayerTimes: { fajr: { time, hours, minutes }, sunrise: {...}, ... } | null,
 *   isLoading: boolean,
 *   error: string | null,
 *   lastFetched: string | null,
 *   settings: {
 *     enabled: boolean,
 *     offsetMinutes: number[],            // multi-select: e.g. [5, 15, 30]
 *     qazaReminderEnabled: boolean,       // notify 15 min before prayer becomes qaza
 *     perPrayer: { fajr: true, dhuhr: true, ... }
 *   },
 *   scheduledCount: number,
 * }
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchPrayerTimes } from '../services/prayerTimesApi';
import {
  scheduleDailyNotifications,
  cancelAllNotifications,
  requestPermissions,
  getScheduledCount,
} from '../services/notificationService';
import { DEFAULT_REMINDER_OFFSETS } from '../constants';
import { PRAYER_IDS } from '../../prayer/constants';
import { StorageService } from '../../../shared/utils/storageUtils';

const SETTINGS_KEY = '@notification_settings';

// ---- Async Thunks ----

/**
 * Fetch prayer times and optionally schedule notifications
 */
export const loadPrayerTimes = createAsyncThunk(
  'notification/loadPrayerTimes',
  async (_, { getState }) => {
    const result = await fetchPrayerTimes();
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch prayer times');
    }
    return result.data;
  }
);

/**
 * Schedule notifications based on current prayer times and settings
 */
export const scheduleNotifications = createAsyncThunk(
  'notification/schedule',
  async (_, { getState }) => {
    const { notification } = getState();
    const { prayerTimes, settings } = notification;

    if (!prayerTimes || !settings.enabled) {
      await cancelAllNotifications();
      return 0;
    }

    // Request permissions first
    const permResult = await requestPermissions();
    if (!permResult.granted) {
      throw new Error('Notification permissions not granted');
    }

    // Filter prayer times based on per-prayer settings.
    // Skip non-prayer entries like `sunrise` (used only for qaza-window math).
    const filteredTimes = {};
    Object.entries(prayerTimes).forEach(([prayerId, timeData]) => {
      if (!PRAYER_IDS.includes(prayerId)) return;
      if (settings.perPrayer[prayerId] !== false) {
        filteredTimes[prayerId] = timeData;
      }
    });

    const result = await scheduleDailyNotifications(filteredTimes, settings.offsetMinutes, {
      qazaReminderEnabled: settings.qazaReminderEnabled,
      allPrayerTimes: prayerTimes, // unfiltered, for qaza-end lookups (incl. sunrise)
    });
    if (!result.success) {
      throw new Error(result.error);
    }

    return result.scheduled.length;
  }
);

/**
 * Load notification settings from storage
 */
export const hydrateNotificationSettings = createAsyncThunk(
  'notification/hydrateSettings',
  async () => {
    const settings = await StorageService.getItem(SETTINGS_KEY);
    return settings;
  }
);

// ---- Initial State ----

const defaultPerPrayer = PRAYER_IDS.reduce((acc, id) => {
  acc[id] = true;
  return acc;
}, {});

const initialState = {
  prayerTimes: null,
  isLoading: false,
  error: null,
  lastFetched: null,
  settings: {
    enabled: true,
    offsetMinutes: [...DEFAULT_REMINDER_OFFSETS],
    qazaReminderEnabled: true,
    perPrayer: defaultPerPrayer,
  },
  scheduledCount: 0,
};

// ---- Slice ----

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    toggleNotifications: (state, action) => {
      state.settings.enabled = action.payload ?? !state.settings.enabled;
    },

    // Toggle a reminder offset (in minutes) in/out of the multi-select array.
    toggleOffsetMinute: (state, action) => {
      const value = action.payload;
      if (!Array.isArray(state.settings.offsetMinutes)) {
        state.settings.offsetMinutes = [];
      }
      const idx = state.settings.offsetMinutes.indexOf(value);
      if (idx >= 0) {
        state.settings.offsetMinutes.splice(idx, 1);
      } else {
        state.settings.offsetMinutes.push(value);
        state.settings.offsetMinutes.sort((a, b) => a - b);
      }
    },

    toggleQazaReminder: (state, action) => {
      state.settings.qazaReminderEnabled =
        action.payload ?? !state.settings.qazaReminderEnabled;
    },

    togglePrayerNotification: (state, action) => {
      const { prayerId } = action.payload;
      state.settings.perPrayer[prayerId] = !state.settings.perPrayer[prayerId];
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Load prayer times
      .addCase(loadPrayerTimes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadPrayerTimes.fulfilled, (state, action) => {
        state.prayerTimes = action.payload;
        state.isLoading = false;
        state.lastFetched = new Date().toISOString();
      })
      .addCase(loadPrayerTimes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      })
      // Schedule notifications
      .addCase(scheduleNotifications.fulfilled, (state, action) => {
        state.scheduledCount = action.payload;
      })
      .addCase(scheduleNotifications.rejected, (state, action) => {
        state.error = action.error.message;
      })
      // Hydrate settings (with migration from older single-offset shape)
      .addCase(hydrateNotificationSettings.fulfilled, (state, action) => {
        if (!action.payload) return;
        const merged = { ...state.settings, ...action.payload };
        // Older versions stored a single number — wrap into array.
        if (typeof merged.offsetMinutes === 'number') {
          merged.offsetMinutes = [merged.offsetMinutes];
        }
        if (!Array.isArray(merged.offsetMinutes)) {
          merged.offsetMinutes = [...DEFAULT_REMINDER_OFFSETS];
        }
        if (typeof merged.qazaReminderEnabled !== 'boolean') {
          merged.qazaReminderEnabled = true;
        }
        state.settings = merged;
      });
  },
});

// ---- Selectors (DRY) ----

export const selectPrayerTimes = (state) => state.notification.prayerTimes;
export const selectNotificationSettings = (state) => state.notification.settings;
export const selectIsLoadingTimes = (state) => state.notification.isLoading;
export const selectTimesError = (state) => state.notification.error;
export const selectScheduledCount = (state) => state.notification.scheduledCount;

export const {
  toggleNotifications,
  toggleOffsetMinute,
  toggleQazaReminder,
  togglePrayerNotification,
  clearError,
} = notificationSlice.actions;

export default notificationSlice.reducer;
