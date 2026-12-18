import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../../shared/theme';

/**
 * PeriodSelector - Navigate between periods (DRY - used across all stat screens)
 * Open/Closed: Works with any period label via props
 */
const PeriodSelector = ({ label, onPrevious, onNext, canGoNext = true }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onPrevious}>
        <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
      </TouchableOpacity>

      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={[styles.button, !canGoNext && styles.disabled]}
        onPress={onNext}
        disabled={!canGoNext}
      >
        <Ionicons
          name="chevron-forward"
          size={20}
          color={canGoNext ? COLORS.primary : COLORS.textLight}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  button: {
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
});

export default React.memo(PeriodSelector);
