/**
 * Excel data formatters
 * Single Responsibility: Transform prayer records into exportable format
 * DRY: One formatter for all export needs
 */
import { PRAYERS, PRAYER_STATUS } from '../../prayer/constants';
import { formatDisplayDate, getDayName } from '../../../shared/utils/dateUtils';

/**
 * Format status for display in Excel
 */
const formatStatus = (status) => {
  switch (status) {
    case PRAYER_STATUS.PRAYED:
      return 'Yes';
    case PRAYER_STATUS.MISSED:
      return 'No';
    default:
      return '-';
  }
};

/**
 * Convert prayer records to Excel-ready row data
 * @param {Object} records - All prayer records
 * @param {string[]} dateKeys - Date keys to include
 * @returns {Array<Array>} Array of rows (each row is an array of cells)
 */
export const formatRecordsForExcel = (records, dateKeys) => {
  // Header row
  const headers = [
    'Date',
    'Day',
    ...PRAYERS.map((p) => p.name),
    'Total Prayed',
    'Total Missed',
    'Completion %',
  ];

  // Data rows
  const rows = dateKeys.map((dateKey) => {
    const dayRecord = records[dateKey] || {};
    let prayed = 0;
    let missed = 0;

    const prayerStatuses = PRAYERS.map((prayer) => {
      const status = dayRecord[prayer.id] || PRAYER_STATUS.PENDING;
      if (status === PRAYER_STATUS.PRAYED) prayed++;
      if (status === PRAYER_STATUS.MISSED) missed++;
      return formatStatus(status);
    });

    const percentage = Math.round((prayed / PRAYERS.length) * 100);

    return [
      dateKey,
      getDayName(dateKey),
      ...prayerStatuses,
      prayed,
      missed,
      `${percentage}%`,
    ];
  });

  // Summary row
  const totalPrayed = rows.reduce((sum, row) => sum + (row[7] || 0), 0);
  const totalMissed = rows.reduce((sum, row) => sum + (row[8] || 0), 0);
  const totalPossible = dateKeys.length * PRAYERS.length;
  const overallPercentage = totalPossible > 0
    ? Math.round((totalPrayed / totalPossible) * 100)
    : 0;

  const summaryRows = [
    [], // Empty row
    ['SUMMARY'],
    ['Total Days', dateKeys.length],
    ['Total Prayers Offered', totalPrayed],
    ['Total Prayers Missed', totalMissed],
    ['Overall Completion', `${overallPercentage}%`],
  ];

  return [headers, ...rows, ...summaryRows];
};

/**
 * Generate filename with current date
 */
export const generateExportFilename = (periodLabel) => {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  return `PrayerTracker_${periodLabel}_${dateStr}.xlsx`;
};
