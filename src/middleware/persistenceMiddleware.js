/**
 * Redux middleware for auto-persisting prayer records
 * Single Responsibility: Only handles persistence side-effects
 *
 * Listens for prayer state changes and persists to AsyncStorage
 * ensuring ACID-like consistency (Atomicity: full record saved at once)
 */
import { PrayerStorage } from '../shared/utils/storageUtils';
import { refreshAllWidgets } from '../widgets/refreshWidgets';

// Actions that should trigger persistence
const PERSIST_ACTIONS = [
  'prayer/togglePrayer',
  'prayer/setPrayerStatus',
  'prayer/markAllPrayed',
  'prayer/resetDay',
  'prayer/initializeToday',
];

// Actions that should also trigger a widget redraw
const WIDGET_REFRESH_ACTIONS = new Set([
  ...PERSIST_ACTIONS,
  'notification/loadPrayerTimes/fulfilled',
  'prayer/hydrate/fulfilled',
]);

let persistTimeout = null;

/**
 * Debounced persistence middleware
 * Batches rapid changes into a single write (performance optimization)
 */
const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  if (PERSIST_ACTIONS.includes(action.type)) {
    // Debounce: wait 500ms after last change before persisting
    if (persistTimeout) {
      clearTimeout(persistTimeout);
    }
    persistTimeout = setTimeout(() => {
      const { prayer } = store.getState();
      PrayerStorage.saveRecords(prayer.records)
        .catch((error) => {
          console.error('Failed to persist prayer records:', error);
        })
        .finally(() => {
          // Persist first, then refresh widgets so they read fresh data.
          refreshAllWidgets();
        });
    }, 500);
  } else if (WIDGET_REFRESH_ACTIONS.has(action.type)) {
    // Non-persisting events (e.g. prayer times loaded) — just refresh widgets.
    refreshAllWidgets();
  }

  return result;
};

export default persistenceMiddleware;
