/**
 * Prayer Redux Slice
 * Single Responsibility: Manages prayer record state only
 *
 * State Shape:
 * {
 *   records: {
 *     '2024-01-15': {
 *       fajr: 'prayed',
 *       dhuhr: 'missed',
 *       asr: 'pending',
 *       maghrib: 'pending',
 *       isha: 'pending',
 *     }
 *   },
 *   isLoading: boolean,
 *   isHydrated: boolean,
 * }
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { PrayerStorage } from '../../../shared/utils/storageUtils';
import { getTodayKey } from '../../../shared/utils/dateUtils';
import { PRAYER_IDS, PRAYER_STATUS } from '../constants';

// ---- Async Thunks (Interface Segregation - separate async operations) ----

/**
 * Load prayer records from AsyncStorage on app start
 */
export const hydratePrayerRecords = createAsyncThunk(
  'prayer/hydrate',
  async () => {
    const records = await PrayerStorage.loadRecords();
    return records;
  }
);

/**
 * Persist prayer records to AsyncStorage
 */
export const persistPrayerRecords = createAsyncThunk(
  'prayer/persist',
  async (_, { getState }) => {
    const { prayer } = getState();
    await PrayerStorage.saveRecords(prayer.records);
    return true;
  }
);

// ---- Helper Functions (DRY) ----

/**
 * Create a default day record with all prayers pending
 */
const createDefaultDayRecord = () => {
  return PRAYER_IDS.reduce((acc, prayerId) => {
    acc[prayerId] = PRAYER_STATUS.PENDING;
    return acc;
  }, {});
};

/**
 * Ensure a day record exists in state
 */
const ensureDayExists = (state, dateKey) => {
  if (!state.records[dateKey]) {
    state.records[dateKey] = createDefaultDayRecord();
  }
};

// ---- Slice Definition ----

const initialState = {
  records: {},
  isLoading: false,
  isHydrated: false,
};

const prayerSlice = createSlice({
  name: 'prayer',
  initialState,
  reducers: {
    /**
     * Toggle a single prayer's status for a date
     * Cycles: pending -> prayed -> missed -> pending
     */
    togglePrayer: (state, action) => {
      const { dateKey, prayerId } = action.payload;
      ensureDayExists(state, dateKey);

      const currentStatus = state.records[dateKey][prayerId];
      const statusCycle = {
        [PRAYER_STATUS.PENDING]: PRAYER_STATUS.PRAYED,
        [PRAYER_STATUS.PRAYED]: PRAYER_STATUS.MISSED,
        [PRAYER_STATUS.MISSED]: PRAYER_STATUS.PENDING,
      };

      state.records[dateKey][prayerId] = statusCycle[currentStatus] || PRAYER_STATUS.PRAYED;
    },

    /**
     * Set a specific prayer status directly
     */
    setPrayerStatus: (state, action) => {
      const { dateKey, prayerId, status } = action.payload;
      ensureDayExists(state, dateKey);
      state.records[dateKey][prayerId] = status;
    },

    /**
     * Mark all prayers for a day as prayed
     */
    markAllPrayed: (state, action) => {
      const { dateKey } = action.payload;
      state.records[dateKey] = PRAYER_IDS.reduce((acc, prayerId) => {
        acc[prayerId] = PRAYER_STATUS.PRAYED;
        return acc;
      }, {});
    },

    /**
     * Reset a specific day's records
     */
    resetDay: (state, action) => {
      const { dateKey } = action.payload;
      state.records[dateKey] = createDefaultDayRecord();
    },

    /**
     * Initialize today's record if not exists
     */
    initializeToday: (state) => {
      const today = getTodayKey();
      ensureDayExists(state, today);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydratePrayerRecords.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(hydratePrayerRecords.fulfilled, (state, action) => {
        state.records = action.payload || {};
        state.isLoading = false;
        state.isHydrated = true;
        // Ensure today exists
        const today = getTodayKey();
        ensureDayExists(state, today);
      })
      .addCase(hydratePrayerRecords.rejected, (state) => {
        state.isLoading = false;
        state.isHydrated = true;
      });
  },
});

// ---- Selectors (DRY - reusable across components) ----

export const selectAllRecords = (state) => state.prayer.records;

export const selectDayRecord = (dateKey) => (state) => {
  return state.prayer.records[dateKey] || createDefaultDayRecord();
};

export const selectPrayerStatus = (dateKey, prayerId) => (state) => {
  const dayRecord = state.prayer.records[dateKey];
  return dayRecord ? dayRecord[prayerId] : PRAYER_STATUS.PENDING;
};

export const selectIsLoading = (state) => state.prayer.isLoading;
export const selectIsHydrated = (state) => state.prayer.isHydrated;

export const {
  togglePrayer,
  setPrayerStatus,
  markAllPrayed,
  resetDay,
  initializeToday,
} = prayerSlice.actions;

export default prayerSlice.reducer;
