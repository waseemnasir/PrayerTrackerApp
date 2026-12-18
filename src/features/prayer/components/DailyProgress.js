import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';
import { PRAYER_IDS, PRAYER_STATUS, TOTAL_DAILY_PRAYERS } from '../constants';

/**
 * DailyProgress Component
 * Single Responsibility: Shows daily prayer completion progress
 */
const DailyProgress = ({ dayRecord }) => {
  const prayedCount = PRAYER_IDS.filter(
    (id) => dayRecord[id] === PRAYER_STATUS.PRAYED
  ).length;

  const missedCount = PRAYER_IDS.filter(
    (id) => dayRecord[id] === PRAYER_STATUS.MISSED
  ).length;

  const percentage = Math.round((prayedCount / TOTAL_DAILY_PRAYERS) * 100);
  const progressWidth = `${percentage}%`;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Today's Progress</Text>
        <Text style={styles.percentage}>{percentage}%</Text>
      </View>

      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: progressWidth }]} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <View style={[styles.dot, { backgroundColor: COLORS.statusColors.prayed }]} />
          <Text style={styles.statText}>{prayedCount} Prayed</Text>
        </View>
        <View style={styles.stat}>
          <View style={[styles.dot, { backgroundColor: COLORS.statusColors.missed }]} />
          <Text style={styles.statText}>{missedCount} Missed</Text>
        </View>
        <View style={styles.stat}>
          <View style={[styles.dot, { backgroundColor: COLORS.statusColors.pending }]} />
          <Text style={styles.statText}>
            {TOTAL_DAILY_PRAYERS - prayedCount - missedCount} Pending
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...SHADOW.small,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  percentage: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: COLORS.divider,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.full,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  statText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});

export default React.memo(DailyProgress);
