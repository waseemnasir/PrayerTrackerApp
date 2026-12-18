/**
 * Redux Store Configuration
 * Single Responsibility: Store setup and configuration only
 */
import { configureStore } from '@reduxjs/toolkit';
import prayerReducer from '../features/prayer/slices/prayerSlice';
import notificationReducer from '../features/notification/slices/notificationSlice';
import persistenceMiddleware from '../middleware/persistenceMiddleware';

const store = configureStore({
  reducer: {
    prayer: prayerReducer,
    notification: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(persistenceMiddleware),
});

export default store;
