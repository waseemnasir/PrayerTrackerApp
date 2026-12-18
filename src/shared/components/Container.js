import React from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { COLORS, SPACING } from '../theme';

/**
 * Reusable container component (DRY - used across all screens)
 * Single Responsibility: Only handles screen-level layout
 */
const Container = ({ children, style, padded = true }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={[styles.container, padded && styles.padded, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  padded: {
    paddingHorizontal: SPACING.md,
  },
});

export default Container;
