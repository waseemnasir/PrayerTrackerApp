import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';

/**
 * StatCard - Reusable stat display card (DRY)
 * Open/Closed: Extensible via props
 */
const StatCard = ({ title, value, subtitle, icon, color = COLORS.primary, small = false }) => {
  return (
    <View style={[styles.card, small && styles.smallCard]}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={small ? 20 : 24} color={color} />
      </View>
      <Text style={[styles.value, small && styles.smallValue, { color }]}>{value}</Text>
      <Text style={[styles.title, small && styles.smallTitle]}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    minWidth: 100,
    flex: 1,
    marginHorizontal: SPACING.xs,
    ...SHADOW.small,
  },
  smallCard: {
    padding: SPACING.sm,
    minWidth: 80,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  value: {
    ...TYPOGRAPHY.h1,
  },
  smallValue: {
    ...TYPOGRAPHY.h2,
  },
  title: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  smallTitle: {
    fontSize: 11,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
    marginTop: 2,
  },
});

export default React.memo(StatCard);
