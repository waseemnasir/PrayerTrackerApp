import React, { useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  togglePrayer,
  markAllPrayed,
  selectDayRecord,
  hydratePrayerRecords,
  selectIsHydrated,
  initializeToday,
} from '../slices/prayerSlice';
import {
  loadPrayerTimes,
  scheduleNotifications,
  hydrateNotificationSettings,
  selectPrayerTimes,
  selectIsLoadingTimes,
  selectTimesError,
} from '../../notification/slices/notificationSlice';
import { configureNotifications, requestPermissions } from '../../notification/services/notificationService';
import { getTodayKey, formatDisplayDate } from '../../../shared/utils/dateUtils';
import { Container, Header } from '../../../shared/components';
import PrayerList from '../components/PrayerList';
import DailyProgress from '../components/DailyProgress';
import PrayerTimesCard from '../../notification/components/PrayerTimesCard';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';

/**
 * HomeScreen - Main prayer tracking screen
 * Single Responsibility: Orchestrates daily prayer tracking UI
 */
const HomeScreen = () => {
  const dispatch = useAppDispatch();
  const todayKey = getTodayKey();
  const dayRecord = useAppSelector(selectDayRecord(todayKey));
  const isHydrated = useAppSelector(selectIsHydrated);
  const prayerTimes = useAppSelector(selectPrayerTimes);
  const isLoadingTimes = useAppSelector(selectIsLoadingTimes);
  const timesError = useAppSelector(selectTimesError);

  // Initialize app: hydrate data + configure notifications
  useEffect(() => {
    configureNotifications();
    dispatch(hydratePrayerRecords());
    dispatch(hydrateNotificationSettings());

    // Fetch prayer times & schedule notifications
    const initNotifications = async () => {
      await requestPermissions();
      const result = await dispatch(loadPrayerTimes()).unwrap();
      if (result) {
        dispatch(scheduleNotifications());
      }
    };
    initNotifications();
  }, [dispatch]);

  useEffect(() => {
    if (isHydrated) {
      dispatch(initializeToday());
    }
  }, [isHydrated, dispatch]);

  const handleToggle = useCallback(
    (prayerId) => {
      dispatch(togglePrayer({ dateKey: todayKey, prayerId }));
    },
    [dispatch, todayKey]
  );

  const handleMarkAll = useCallback(() => {
    dispatch(markAllPrayed({ dateKey: todayKey }));
  }, [dispatch, todayKey]);

  return (
    <Container padded={false}>
      <Header
        title="Prayer Tracker"
        subtitle={formatDisplayDate(todayKey)}
        rightAction="Mark All"
        rightIcon="checkmark-done"
        onRightPress={handleMarkAll}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Prayer Times from Aladhan API */}
        <PrayerTimesCard
          prayerTimes={prayerTimes}
          isLoading={isLoadingTimes}
          error={timesError}
        />

        <DailyProgress dayRecord={dayRecord} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Prayers</Text>
          <Text style={styles.tapHint}>Tap to change status</Text>
        </View>

        <PrayerList dayRecord={dayRecord} onToggle={handleToggle} />
      </ScrollView>
    </Container>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  tapHint: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
  },
});

export default HomeScreen;
