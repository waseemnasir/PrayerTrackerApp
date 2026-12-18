import React, { useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import PrayerCard from './PrayerCard';
import { PRAYERS } from '../constants';
import { SPACING } from '../../../shared/theme';

/**
 * PrayerList Component
 * Single Responsibility: Renders the list of prayer cards
 * Dependency Inversion: Depends on abstractions (prayer data), not concrete implementations
 */
const PrayerList = ({ dayRecord, onToggle, disabled = false }) => {
  const renderItem = useCallback(
    ({ item }) => (
      <PrayerCard
        prayerId={item.id}
        status={dayRecord[item.id]}
        onToggle={onToggle}
        disabled={disabled}
      />
    ),
    [dayRecord, onToggle, disabled]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <FlatList
      data={PRAYERS}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      scrollEnabled={false}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingTop: SPACING.sm,
  },
});

export default React.memo(PrayerList);
