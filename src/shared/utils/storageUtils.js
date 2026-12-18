/**
 * AsyncStorage wrapper following Single Responsibility Principle.
 * All storage operations are centralized here.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  PRAYER_RECORDS: '@prayer_records',
  APP_SETTINGS: '@app_settings',
  LAST_SYNC: '@last_sync',
};

/**
 * Generic storage operations (DRY - reused across features)
 */
const StorageService = {
  async getItem(key) {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error(`Error reading ${key} from storage:`, error);
      return null;
    }
  },

  async setItem(key, value) {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
      return true;
    } catch (error) {
      console.error(`Error writing ${key} to storage:`, error);
      return false;
    }
  },

  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key} from storage:`, error);
      return false;
    }
  },

  async clear() {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  },
};

/**
 * Prayer-specific storage operations
 */
export const PrayerStorage = {
  async loadRecords() {
    return (await StorageService.getItem(STORAGE_KEYS.PRAYER_RECORDS)) || {};
  },

  async saveRecords(records) {
    return StorageService.setItem(STORAGE_KEYS.PRAYER_RECORDS, records);
  },

  async loadSettings() {
    return (
      (await StorageService.getItem(STORAGE_KEYS.APP_SETTINGS)) || {
        notifications: true,
        reminderTime: 15,
      }
    );
  },

  async saveSettings(settings) {
    return StorageService.setItem(STORAGE_KEYS.APP_SETTINGS, settings);
  },
};

export { STORAGE_KEYS, StorageService };
