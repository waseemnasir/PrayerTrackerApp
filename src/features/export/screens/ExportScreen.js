import React, { useState, useCallback } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../../app/hooks';
import { selectAllRecords } from '../../prayer/slices/prayerSlice';
import { Container, Header } from '../../../shared/components';
import { exportAndShare } from '../services/excelService';
import {
  getCurrentWeekDates,
  getCurrentMonthDates,
  getCurrentYearDates,
} from '../../../shared/utils/dateUtils';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../../shared/theme';

/**
 * ExportScreen
 * Single Responsibility: Handles all export-related user interactions
 */

const EXPORT_OPTIONS = [
  {
    id: 'week',
    label: 'This Week',
    icon: 'calendar-outline',
    color: COLORS.info,
    description: 'Export current week prayer records',
    getDateKeys: getCurrentWeekDates,
    periodLabel: 'Weekly',
  },
  {
    id: 'month',
    label: 'This Month',
    icon: 'calendar',
    color: COLORS.success,
    description: 'Export current month prayer records',
    getDateKeys: getCurrentMonthDates,
    periodLabel: 'Monthly',
  },
  {
    id: 'year',
    label: 'This Year',
    icon: 'globe-outline',
    color: COLORS.warning,
    description: 'Export full year prayer records',
    getDateKeys: getCurrentYearDates,
    periodLabel: 'Annual',
  },
  {
    id: 'all',
    label: 'All Records',
    icon: 'archive-outline',
    color: COLORS.primary,
    description: 'Export all saved prayer records',
    getDateKeys: null, // Special case: uses all record keys
    periodLabel: 'All',
  },
];

const ExportScreen = () => {
  const records = useAppSelector(selectAllRecords);
  const [exportingId, setExportingId] = useState(null);

  const handleExport = useCallback(
    async (option) => {
      setExportingId(option.id);

      try {
        let dateKeys;
        if (option.getDateKeys) {
          dateKeys = option.getDateKeys();
        } else {
          // All records: sort by date
          dateKeys = Object.keys(records).sort();
        }

        if (dateKeys.length === 0) {
          Alert.alert('No Data', 'There are no prayer records to export for this period.');
          setExportingId(null);
          return;
        }

        const result = await exportAndShare(records, dateKeys, option.periodLabel);

        if (!result.success) {
          Alert.alert('Export Error', result.error || 'Failed to export records.');
        }
      } catch (error) {
        Alert.alert('Error', 'Something went wrong while exporting.');
      } finally {
        setExportingId(null);
      }
    },
    [records]
  );

  const totalRecords = Object.keys(records).length;

  return (
    <Container padded={false}>
      <Header title="Export Records" subtitle="Download your prayer data" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={COLORS.info} />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Export to Excel</Text>
            <Text style={styles.infoText}>
              Your prayer records will be exported as an Excel (.xlsx) file that you can
              share, save, or view on any device.
            </Text>
          </View>
        </View>

        <Text style={styles.recordCount}>
          {totalRecords} days of records available
        </Text>

        {EXPORT_OPTIONS.map((option) => {
          const isExporting = exportingId === option.id;

          return (
            <TouchableOpacity
              key={option.id}
              style={styles.exportCard}
              onPress={() => handleExport(option)}
              disabled={isExporting}
              activeOpacity={0.7}
            >
              <View style={[styles.exportIconContainer, { backgroundColor: option.color + '20' }]}>
                <Ionicons name={option.icon} size={28} color={option.color} />
              </View>
              <View style={styles.exportInfo}>
                <Text style={styles.exportLabel}>{option.label}</Text>
                <Text style={styles.exportDescription}>{option.description}</Text>
              </View>
              {isExporting ? (
                <ActivityIndicator color={option.color} />
              ) : (
                <Ionicons name="download-outline" size={24} color={COLORS.textSecondary} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </Container>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.info + '10',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.info,
  },
  infoContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  infoTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  infoText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  recordCount: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  exportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.small,
  },
  exportIconContainer: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exportInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  exportLabel: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  exportDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});

export default ExportScreen;
