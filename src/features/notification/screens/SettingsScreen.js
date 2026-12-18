import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Switch, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  selectNotificationSettings,
  selectPrayerTimes,
  selectScheduledCount,
  toggleNotifications,
  toggleOffsetMinute,
  toggleQazaReminder,
  togglePrayerNotification,
  scheduleNotifications,
} from '../slices/notificationSlice';
import { Container, Header } from '../../../shared/components';
import { PRAYERS } from '../../prayer/constants';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';
import { StorageService } from '../../../shared/utils/storageUtils';
import { formatTime12h } from '../../../shared/utils/dateUtils';
import {
  CALCULATION_METHOD_LABEL,
  ASR_SCHOOL_LABEL,
  TIMEZONE_LABEL,
} from '../constants';

const OFFSET_OPTIONS = [
  { label: 'At Time', value: 0 },
  { label: '5 min before', value: 5 },
  { label: '10 min before', value: 10 },
  { label: '15 min before', value: 15 },
  { label: '30 min before', value: 30 },
];

const SETTINGS_KEY = '@notification_settings';

/**
 * SettingsScreen
 * Single Responsibility: Notification settings management UI
 */
const SettingsScreen = () => {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectNotificationSettings);
  const prayerTimes = useAppSelector(selectPrayerTimes);
  const scheduledCount = useAppSelector(selectScheduledCount);

  // Persist settings whenever they change
  const persistSettings = useCallback(async (newSettings) => {
    await StorageService.setItem(SETTINGS_KEY, newSettings);
  }, []);

  const handleToggleMain = useCallback(() => {
    dispatch(toggleNotifications());
    const newEnabled = !settings.enabled;
    persistSettings({ ...settings, enabled: newEnabled });

    // Re-schedule or cancel
    setTimeout(() => dispatch(scheduleNotifications()), 300);
  }, [dispatch, settings, persistSettings]);

  const handleToggleOffset = useCallback(
    (value) => {
      dispatch(toggleOffsetMinute(value));
      const current = Array.isArray(settings.offsetMinutes) ? settings.offsetMinutes : [];
      const newOffsets = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value].sort((a, b) => a - b);
      persistSettings({ ...settings, offsetMinutes: newOffsets });

      setTimeout(() => dispatch(scheduleNotifications()), 300);
    },
    [dispatch, settings, persistSettings]
  );

  const handleToggleQaza = useCallback(() => {
    dispatch(toggleQazaReminder());
    persistSettings({
      ...settings,
      qazaReminderEnabled: !settings.qazaReminderEnabled,
    });
    setTimeout(() => dispatch(scheduleNotifications()), 300);
  }, [dispatch, settings, persistSettings]);

  const handleTogglePrayer = useCallback(
    (prayerId) => {
      dispatch(togglePrayerNotification({ prayerId }));
      const newPerPrayer = { ...settings.perPrayer, [prayerId]: !settings.perPrayer[prayerId] };
      persistSettings({ ...settings, perPrayer: newPerPrayer });

      // Re-schedule
      setTimeout(() => dispatch(scheduleNotifications()), 300);
    },
    [dispatch, settings, persistSettings]
  );

  const handleTestNotification = useCallback(async () => {
    try {
      const Notifications = require('expo-notifications');
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🕌 Test Notification',
          body: 'Prayer Tracker notifications are working!',
          sound: 'default',
        },
        trigger: {
          seconds: 3,
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        },
      });
      Alert.alert('Test Sent', 'Notification will arrive in 3 seconds.');
    } catch (error) {
      Alert.alert('Error', 'Notification test failed: ' + error.message);
    }
  }, []);

  return (
    <Container padded={false}>
      <Header title="Settings" subtitle="Notification preferences" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Main Toggle */}
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={22} color={COLORS.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Prayer Notifications</Text>
                <Text style={styles.settingDesc}>
                  {settings.enabled
                    ? `${scheduledCount} notifications scheduled`
                    : 'Notifications are off'}
                </Text>
              </View>
            </View>
            <Switch
              value={settings.enabled}
              onValueChange={handleToggleMain}
              trackColor={{ false: COLORS.divider, true: COLORS.primaryLight + '50' }}
              thumbColor={settings.enabled ? COLORS.primary : COLORS.textLight}
            />
          </View>
        </View>

        {/* Reminder Offsets (multi-select) */}
        <View style={[styles.card, !settings.enabled && styles.disabled]}>
          <Text style={styles.cardTitle}>Reminder Times</Text>
          <Text style={styles.cardDesc}>
            When should you be reminded? Tap to select one or more.
          </Text>
          <View style={styles.offsetOptions}>
            {OFFSET_OPTIONS.map((option) => {
              const selected =
                Array.isArray(settings.offsetMinutes) &&
                settings.offsetMinutes.includes(option.value);
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.offsetChip, selected && styles.offsetChipActive]}
                  onPress={() => handleToggleOffset(option.value)}
                  disabled={!settings.enabled}
                >
                  <Text
                    style={[
                      styles.offsetChipText,
                      selected && styles.offsetChipTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Qaza Warning */}
        <View style={[styles.card, !settings.enabled && styles.disabled]}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="alarm" size={22} color={COLORS.warning} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Qaza Warning</Text>
                <Text style={styles.settingDesc}>
                  Notify 15 minutes before a prayer becomes Qaza
                </Text>
              </View>
            </View>
            <Switch
              value={settings.qazaReminderEnabled !== false}
              onValueChange={handleToggleQaza}
              trackColor={{ false: COLORS.divider, true: COLORS.warning + '50' }}
              thumbColor={
                settings.qazaReminderEnabled !== false ? COLORS.warning : COLORS.textLight
              }
              disabled={!settings.enabled}
            />
          </View>
        </View>

        {/* Per-Prayer Toggle */}
        <View style={[styles.card, !settings.enabled && styles.disabled]}>
          <Text style={styles.cardTitle}>Individual Prayers</Text>
          <Text style={styles.cardDesc}>Turn notifications on/off for each prayer</Text>
          {PRAYERS.map((prayer) => (
            <View key={prayer.id} style={styles.prayerToggleRow}>
              <View style={styles.prayerToggleInfo}>
                <View
                  style={[
                    styles.prayerDot,
                    { backgroundColor: COLORS.prayerColors[prayer.id] },
                  ]}
                />
                <Text style={styles.prayerToggleName}>{prayer.name}</Text>
                {prayerTimes && prayerTimes[prayer.id] && (
                  <Text style={styles.prayerToggleTime}>
                    {formatTime12h(prayerTimes[prayer.id].time)}
                  </Text>
                )}
              </View>
              <Switch
                value={settings.perPrayer[prayer.id] !== false}
                onValueChange={() => handleTogglePrayer(prayer.id)}
                trackColor={{ false: COLORS.divider, true: COLORS.primaryLight + '50' }}
                thumbColor={
                  settings.perPrayer[prayer.id] !== false ? COLORS.primary : COLORS.textLight
                }
                disabled={!settings.enabled}
              />
            </View>
          ))}
        </View>

        {/* Location Info */}
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="location" size={22} color={COLORS.info} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Location</Text>
                <Text style={styles.settingDesc}>Lahore, Pakistan</Text>
              </View>
            </View>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
          </View>
          <Text style={styles.methodText}>
            Based on: {CALCULATION_METHOD_LABEL}
          </Text>
          <Text style={styles.methodText}>Asr school: {ASR_SCHOOL_LABEL}</Text>
          <Text style={styles.methodText}>
            {TIMEZONE_LABEL} · Times may vary
          </Text>
        </View>

        {/* Test Button */}
        <TouchableOpacity style={styles.testButton} onPress={handleTestNotification}>
          <Ionicons name="notifications-outline" size={20} color={COLORS.white} />
          <Text style={styles.testButtonText}>Test Notification</Text>
        </TouchableOpacity>
      </ScrollView>
    </Container>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOW.small,
  },
  disabled: {
    opacity: 0.5,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  cardDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTextContainer: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  settingTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  settingDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  offsetOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  offsetChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  offsetChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  offsetChipText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  offsetChipTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  prayerToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  prayerToggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  prayerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  prayerToggleName: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    flex: 1,
  },
  prayerToggleTime: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textLight,
    marginRight: SPACING.sm,
  },
  methodText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
  testButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
    ...SHADOW.medium,
  },
  testButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.white,
  },
});

export default SettingsScreen;
