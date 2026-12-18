import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Container, Header } from '../../../shared/components';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import PeriodSelector from '../components/PeriodSelector';
import useStats from '../hooks/useStats';
import { PERIOD_TYPES } from '../../prayer/constants';
import { getDayName, formatShortDate } from '../../../shared/utils/dateUtils';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';

/**
 * WeeklyStatsScreen
 * Single Responsibility: Displays weekly prayer statistics
 */
const WeeklyStatsScreen = () => {
  const [weekOffset, setWeekOffset] = useState(0);
  const { stats, successRates, dateKeys } = useStats(PERIOD_TYPES.WEEKLY, { weekOffset });

  const weekLabel = weekOffset === 0
    ? 'This Week'
    : weekOffset === -1
    ? 'Last Week'
    : `${formatShortDate(dateKeys[0])} - ${formatShortDate(dateKeys[dateKeys.length - 1])}`;

  const handlePrevious = useCallback(() => setWeekOffset((prev) => prev - 1), []);
  const handleNext = useCallback(() => setWeekOffset((prev) => prev + 1), []);

  return (
    <Container padded={false}>
      <Header title="Weekly Stats" subtitle="Track your weekly progress" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <PeriodSelector
          label={weekLabel}
          onPrevious={handlePrevious}
          onNext={handleNext}
          canGoNext={weekOffset < 0}
        />

        <View style={styles.statsRow}>
          <StatCard
            title="Prayed"
            value={stats.totalPrayed}
            icon="checkmark-circle"
            color={COLORS.success}
            small
          />
          <StatCard
            title="Missed"
            value={stats.totalMissed}
            icon="close-circle"
            color={COLORS.danger}
            small
          />
          <StatCard
            title="Rate"
            value={`${stats.overallPercentage}%`}
            icon="trending-up"
            color={COLORS.primary}
            small
          />
          <StatCard
            title="Streak"
            value={stats.streak}
            icon="flame"
            color={COLORS.warning}
            small
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Per Prayer Breakdown</Text>
          {successRates.map((item) => (
            <ProgressBar
              key={item.prayerId}
              prayerId={item.prayerId}
              rate={item.rate}
              prayed={item.prayed}
              total={item.total}
            />
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Breakdown</Text>
          {stats.dailyBreakdown.map((day) => (
            <View key={day.dateKey} style={styles.dayRow}>
              <View style={styles.dayInfo}>
                <Text style={styles.dayName}>{getDayName(day.dateKey)}</Text>
                <Text style={styles.dayDate}>{formatShortDate(day.dateKey)}</Text>
              </View>
              <View style={styles.dayBarBg}>
                <View
                  style={[
                    styles.dayBarFill,
                    { width: `${day.percentage}%` },
                  ]}
                />
              </View>
              <Text style={styles.dayPercentage}>{day.percentage}%</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Container>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  section: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOW.small,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  dayInfo: {
    width: 60,
  },
  dayName: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '600',
    color: COLORS.text,
  },
  dayDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
  },
  dayBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.divider,
    borderRadius: BORDER_RADIUS.full,
    marginHorizontal: SPACING.sm,
    overflow: 'hidden',
  },
  dayBarFill: {
    height: '100%',
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.full,
  },
  dayPercentage: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    width: 36,
    textAlign: 'right',
  },
});

export default WeeklyStatsScreen;
