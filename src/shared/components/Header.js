import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, SHADOW } from '../theme';

/**
 * Reusable header component (DRY)
 * Open/Closed Principle: Extensible via props without modification
 */
const Header = ({ title, subtitle, rightAction, rightIcon, onRightPress }) => {
  return (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {rightAction && (
        <TouchableOpacity style={styles.rightButton} onPress={onRightPress}>
          {rightIcon && (
            <Ionicons name={rightIcon} size={24} color={COLORS.white} />
          )}
          {typeof rightAction === 'string' && (
            <Text style={styles.rightActionText}>{rightAction}</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOW.medium,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textOnPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textOnPrimary,
    opacity: 0.8,
    marginTop: SPACING.xs,
  },
  rightButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  rightActionText: {
    ...TYPOGRAPHY.button,
    color: COLORS.textOnPrimary,
    marginLeft: SPACING.xs,
  },
});

export default Header;
