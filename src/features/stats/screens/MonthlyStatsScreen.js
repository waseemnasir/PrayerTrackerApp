import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Container, Header } from '../../../shared/components';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import PeriodSelector from '../components/PeriodSelector';
import useStats from '../hooks/useStats';
import { PERIOD_TYPES } from '../../prayer/constants';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * MonthlyStatsScreen
 * Single Responsibility: Displays monthly prayer statistics
 */
const MonthlyStatsScreen = () => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const { stats, successRates } = useStats(PERIOD_TYPES.MONTHLY, { year, month });

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const monthLabel = `${MONTH_NAMES[month]} ${year}`;

  const handlePrevious = useCallback(() => {
    setMonth((prev) => {
      if (prev === 0) {
        setYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  }, []);

  const handleNext = useCallback(() => {
    setMonth((prev) => {
      if (prev === 11) {
        setYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  }, []);

  // Build a simple calendar grid
  const renderCalendarGrid = () => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weeks = [];
    let currentDay = 1 - firstDay;

    for (let week = 0; week < 6 && currentDay <= daysInMonth; week++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        if (currentDay > 0 && currentDay <= daysInMonth) {
          const dayData = stats.dailyBreakdown.find((item) => {
            const dayNum = parseInt(item.dateKey.split('-')[2], 10);
            return dayNum === currentDay;
          });
          const pct = dayData ? dayData.percentage : 0;
          const bgColor = pct === 100 ? COLORS.success + '30'
            : pct > 0 ? COLORS.warning + '30'
            : 'transparent';

          days.push(
            <View key={`${week}-${d}`} style={[styles.calDay, { backgroundColor: bgColor }]}>
              <Text style={styles.calDayText}>{currentDay}</Text>
            </View>
          );
        } else {
          days.push(<View key={`${week}-${d}`} style={styles.calDay} />);
        }
        currentDay++;
      }
      weeks.push(
        <View key={week} style={styles.calWeek}>
          {days}
        </View>
      );
    }

    return weeks;
  };

  return (
    <Container padded={false}>
      <Header title="Monthly Stats" subtitle="Your monthly overview" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <PeriodSelector
          label={monthLabel}
          onPrevious={handlePrevious}
          onNext={handleNext}
          canGoNext={!isCurrentMonth}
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
            icon="stats-chart"
            color={COLORS.primary}
            small
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Calendar View</Text>
          <View style={styles.calHeader}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <Text key={d} style={styles.calHeaderText}>{d}</Text>
            ))}
          </View>
          {renderCalendarGrid()}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.success + '30' }]} />
              <Text style={styles.legendText}>All Prayed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.warning + '30' }]} />
              <Text style={styles.legendText}>Partial</Text>
            </View>
          </View>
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
  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.xs,
  },
  calHeaderText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
    width: 36,
    textAlign: 'center',
    fontWeight: '600',
  },
  calWeek: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 2,
  },
  calDay: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calDayText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.text,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.md,
    gap: SPACING.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: SPACING.xs,
  },
  legendText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});

export default MonthlyStatsScreen;
