/**
 * Notification Service
 * Single Responsibility: Handles all notification scheduling and management
 * ACID-like: Cancels all old notifications before scheduling new ones (Atomicity)
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  NOTIFICATION_CHANNEL,
  PRAYER_MESSAGES,
  QAZA_MESSAGES,
  QAZA_END_BY_PRAYER,
  QAZA_REMINDER_OFFSET,
  DEFAULT_REMINDER_OFFSETS,
} from '../constants';
import { PRAYERS } from '../../prayer/constants';
import { formatTime12h } from '../../../shared/utils/dateUtils';

/**
 * Configure notification behavior
 */
export const configureNotifications = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
};

/**
 * Request notification permissions
 */
export const requestPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();

    if (existingStatus === 'granted') {
      return { granted: true };
    }

    const { status } = await Notifications.requestPermissionsAsync();

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL.id, {
        name: NOTIFICATION_CHANNEL.name,
        description: NOTIFICATION_CHANNEL.description,
        importance: NOTIFICATION_CHANNEL.importance,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    return { granted: status === 'granted' };
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return { granted: false, error: error.message };
  }
};

/**
 * Schedule prayer notifications for a given set of prayer times.
 * @param {Object} prayerTimes - filtered prayers to notify for: { fajr: { hours, minutes, time }, ... }
 * @param {number[]|number} offsetMinutes - One or more "minutes before prayer" reminders.
 * @param {Object} [options]
 * @param {boolean} [options.qazaReminderEnabled] - Also fire a warning 15 min before each prayer's qaza window closes.
 * @param {Object} [options.allPrayerTimes] - Unfiltered prayer times (incl. sunrise) for qaza-end lookup.
 */
export const scheduleDailyNotifications = async (
  prayerTimes,
  offsetMinutes = DEFAULT_REMINDER_OFFSETS,
  options = {}
) => {
  const { qazaReminderEnabled = false, allPrayerTimes = prayerTimes } = options;
  const offsets = Array.isArray(offsetMinutes) ? offsetMinutes : [offsetMinutes];

  try {
    // ACID: Cancel all existing notifications first (Atomicity)
    await Notifications.cancelAllScheduledNotificationsAsync();

    const now = new Date();
    const scheduledIds = [];

    for (const prayer of PRAYERS) {
      const timeData = prayerTimes[prayer.id];
      if (!timeData) continue;

      const message = PRAYER_MESSAGES[prayer.id];

      // One reminder per selected offset
      for (const offset of offsets) {
        const notifyDate = new Date(now);
        notifyDate.setHours(timeData.hours, timeData.minutes, 0, 0);
        notifyDate.setMinutes(notifyDate.getMinutes() - offset);

        if (notifyDate <= now) continue;

        const secondsUntil = Math.floor((notifyDate - now) / 1000);
        const offsetLabel =
          offset === 0 ? 'now' : `in ${offset} minute${offset === 1 ? '' : 's'}`;

        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: `${message.emoji} ${message.title}`,
            body: `${prayer.name} ${offsetLabel} (at ${formatTime12h(timeData.time)})`,
            sound: 'default',
            data: { prayerId: prayer.id, type: 'prayer_reminder', offset },
          },
          trigger: {
            seconds: secondsUntil,
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          },
        });

        scheduledIds.push({
          prayerId: prayer.id,
          id,
          kind: 'reminder',
          offset,
          notifyAt: notifyDate.toLocaleTimeString(),
        });
      }

      // Qaza warning: fired QAZA_REMINDER_OFFSET min before this prayer's qaza window closes
      if (qazaReminderEnabled) {
        const qazaEndKey = QAZA_END_BY_PRAYER[prayer.id];
        const qazaEnd = qazaEndKey ? allPrayerTimes[qazaEndKey] : null;
        const qmsg = QAZA_MESSAGES[prayer.id];
        if (qazaEnd && qmsg) {
          const warnDate = new Date(now);
          warnDate.setHours(qazaEnd.hours, qazaEnd.minutes, 0, 0);
          warnDate.setMinutes(warnDate.getMinutes() - QAZA_REMINDER_OFFSET);

          if (warnDate > now) {
            const secondsUntil = Math.floor((warnDate - now) / 1000);
            const id = await Notifications.scheduleNotificationAsync({
              content: {
                title: `${qmsg.emoji} ${qmsg.title}`,
                body: qmsg.body,
                sound: 'default',
                data: { prayerId: prayer.id, type: 'qaza_warning' },
              },
              trigger: {
                seconds: secondsUntil,
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              },
            });
            scheduledIds.push({
              prayerId: prayer.id,
              id,
              kind: 'qaza_warning',
              notifyAt: warnDate.toLocaleTimeString(),
            });
          }
        }
      }
    }

    return { success: true, scheduled: scheduledIds };
  } catch (error) {
    console.error('Error scheduling notifications:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Cancel all scheduled notifications
 */
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return { success: true };
  } catch (error) {
    console.error('Error canceling notifications:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get count of currently scheduled notifications
 */
export const getScheduledCount = async () => {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.length;
  } catch (error) {
    return 0;
  }
};
