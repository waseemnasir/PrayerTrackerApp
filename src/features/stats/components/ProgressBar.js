import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../../shared/theme';
import { getPrayerById } from '../../prayer/constants';

/**
 * ProgressBar - Shows per-prayer success rate (DRY)
 */
const ProgressBar = ({ prayerId, rate, prayed, total }) => {
  const prayer = getPrayerById(prayerId);
  const color = COLORS.prayerColors[prayerId];
  const fillWidth = `${Math.max(rate, 2)}%`;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.name}>{prayer.name}</Text>
        <Text style={styles.stats}>
          {prayed}/{total} ({rate}%)
        </Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: fillWidth, backgroundColor: color }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  stats: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  barBg: {
    height: 10,
    backgroundColor: COLORS.divider,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: BORDER_RADIUS.full,
  },
});

export default React.memo(ProgressBar);
