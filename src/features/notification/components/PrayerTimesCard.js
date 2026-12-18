import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';
import { PRAYERS } from '../../prayer/constants';
import { formatTime12h } from '../../../shared/utils/dateUtils';

/**
 * PrayerTimesCard - Shows today's prayer times on HomeScreen
 * Single Responsibility: Display-only component for prayer times
 */
const PrayerTimesCard = ({ prayerTimes, isLoading, error }) => {
  if (isLoading) {
    return (
      <View style={styles.card}>
        <ActivityIndicator color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading prayer times...</Text>
      </View>
    );
  }

  if (error || !prayerTimes) {
    return (
      <View style={[styles.card, styles.errorCard]}>
        <Ionicons name="cloud-offline-outline" size={20} color={COLORS.danger} />
        <Text style={styles.errorText}>Could not load prayer times</Text>
      </View>
    );
  }

  // Find the next upcoming prayer
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  let nextPrayerId = null;
  for (const prayer of PRAYERS) {
    const t = prayerTimes[prayer.id];
    if (t) {
      const prayerMinutes = t.hours * 60 + t.minutes;
      if (prayerMinutes > currentMinutes) {
        nextPrayerId = prayer.id;
        break;
      }
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="time-outline" size={18} color={COLORS.primary} />
        <Text style={styles.headerTitle}>Prayer Times - Lahore</Text>
      </View>
      <View style={styles.timesGrid}>
        {PRAYERS.map((prayer) => {
          const t = prayerTimes[prayer.id];
          const isNext = prayer.id === nextPrayerId;
          return (
            <View
              key={prayer.id}
              style={[styles.timeItem, isNext && styles.nextPrayer]}
            >
              {isNext && (
                <View style={styles.nextBadge}>
                  <Text style={styles.nextBadgeText}>NEXT</Text>
                </View>
              )}
              <Text style={[styles.timePrayerName, isNext && styles.nextText]}>
                {prayer.name}
              </Text>
              <Text style={[styles.timeValue, isNext && styles.nextTimeValue]}>
                {t ? formatTime12h(t.time) : '--:--'}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.small,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  loadingText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  errorText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.danger,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  headerTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    fontSize: 12,
  },
  timesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  nextPrayer: {
    backgroundColor: COLORS.primary + '12',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  nextBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginBottom: 4,
  },
  nextBadgeText: {
    ...TYPOGRAPHY.caption,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  timePrayerName: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  nextText: {
    color: COLORS.primary,
  },
  timeValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  nextTimeValue: {
    color: COLORS.primary,
  },
});

export default React.memo(PrayerTimesCard);
