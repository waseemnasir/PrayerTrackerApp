import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';
import { PRAYER_STATUS, getPrayerById } from '../constants';

/**
 * PrayerCard Component
 * Single Responsibility: Displays a single prayer with its status
 * Open/Closed: Extended through props, not modification
 */

const STATUS_CONFIG = {
  [PRAYER_STATUS.PRAYED]: {
    icon: 'checkmark-circle',
    color: COLORS.statusColors.prayed,
    label: 'Prayed',
    bgColor: '#E8F5E9',
  },
  [PRAYER_STATUS.MISSED]: {
    icon: 'close-circle',
    color: COLORS.statusColors.missed,
    label: 'Missed',
    bgColor: '#FFEBEE',
  },
  [PRAYER_STATUS.PENDING]: {
    icon: 'ellipse-outline',
    color: COLORS.statusColors.pending,
    label: 'Pending',
    bgColor: '#F5F5F5',
  },
};

const PrayerCard = ({ prayerId, status, onToggle, disabled = false }) => {
  const prayer = getPrayerById(prayerId);
  const statusConfig = STATUS_CONFIG[status] || STATUS_CONFIG[PRAYER_STATUS.PENDING];
  const prayerColor = COLORS.prayerColors[prayerId];

  const handlePress = useCallback(() => {
    if (!disabled) {
      onToggle(prayerId);
    }
  }, [prayerId, onToggle, disabled]);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderLeftColor: prayerColor },
        disabled && styles.disabled,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
      disabled={disabled}
    >
      <View style={styles.leftSection}>
        <View style={[styles.iconContainer, { backgroundColor: prayerColor + '20' }]}>
          <Ionicons name={prayer.icon} size={24} color={prayerColor} />
        </View>
        <View style={styles.nameContainer}>
          <Text style={styles.prayerName}>{prayer.name}</Text>
          <Text style={styles.arabicName}>{prayer.arabicName}</Text>
        </View>
      </View>

      <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
        <Ionicons name={statusConfig.icon} size={20} color={statusConfig.color} />
        <Text style={[styles.statusText, { color: statusConfig.color }]}>
          {statusConfig.label}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    ...SHADOW.small,
  },
  disabled: {
    opacity: 0.6,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameContainer: {
    marginLeft: SPACING.md,
  },
  prayerName: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  arabicName: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    marginLeft: 4,
  },
});

export default React.memo(PrayerCard);
