import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Container, Header } from '../../../shared/components';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import useStats from '../hooks/useStats';
import { PERIOD_TYPES } from '../../prayer/constants';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * AnnualStatsScreen
 * Single Responsibility: Displays annual prayer statistics
 */
const AnnualStatsScreen = () => {
  const currentYear = new Date().getFullYear();
  const { stats, successRates } = useStats(PERIOD_TYPES.ANNUAL);

  // Group daily breakdown by month
  const monthlyData = MONTH_NAMES_SHORT.map((name, index) => {
    const monthDays = stats.dailyBreakdown.filter((day) => {
      const monthNum = parseInt(day.dateKey.split('-')[1], 10) - 1;
      return monthNum === index;
    });

    const totalPrayed = monthDays.reduce((sum, d) => sum + d.prayed, 0);
    const totalPossible = monthDays.length * 5;
    const percentage = totalPossible > 0 ? Math.round((totalPrayed / totalPossible) * 100) : 0;

    return { name, percentage, totalPrayed, totalPossible };
  });

  const maxBarHeight = 120;

  return (
    <Container padded={false}>
      <Header title="Annual Stats" subtitle={`Year ${currentYear}`} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <StatCard
            title="Total Prayed"
            value={stats.totalPrayed}
            icon="checkmark-circle"
            color={COLORS.success}
            small
          />
          <StatCard
            title="Total Missed"
            value={stats.totalMissed}
            icon="close-circle"
            color={COLORS.danger}
            small
          />
          <StatCard
            title="Overall"
            value={`${stats.overallPercentage}%`}
            icon="trophy"
            color={COLORS.secondary}
            small
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Overview</Text>
          <View style={styles.chartContainer}>
            {monthlyData.map((item) => {
              const barHeight = Math.max((item.percentage / 100) * maxBarHeight, 4);
              const barColor = item.percentage >= 80 ? COLORS.success
                : item.percentage >= 50 ? COLORS.warning
                : item.percentage > 0 ? COLORS.danger
                : COLORS.divider;

              return (
                <View key={item.name} style={styles.barColumn}>
                  <Text style={styles.barValue}>
                    {item.percentage > 0 ? `${item.percentage}%` : ''}
                  </Text>
                  <View style={[styles.bar, { height: barHeight, backgroundColor: barColor }]} />
                  <Text style={styles.barLabel}>{item.name}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Per Prayer Annual Rate</Text>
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
          <Text style={styles.sectionTitle}>Year Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Days Tracked</Text>
            <Text style={styles.summaryValue}>{stats.totalDays}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Perfect Days</Text>
            <Text style={styles.summaryValue}>
              {stats.dailyBreakdown.filter((d) => d.percentage === 100).length}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Current Streak</Text>
            <Text style={styles.summaryValue}>{stats.streak} days</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Prayers Offered</Text>
            <Text style={styles.summaryValue}>{stats.totalPrayed}</Text>
          </View>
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
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    paddingTop: SPACING.md,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 16,
    borderRadius: 4,
    minHeight: 4,
  },
  barValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 9,
    marginBottom: 2,
  },
  barLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: SPACING.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  summaryLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.text,
  },
});

export default AnnualStatsScreen;
