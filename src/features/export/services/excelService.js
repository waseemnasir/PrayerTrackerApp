/**
 * Excel Service
 * Single Responsibility: Handles Excel file generation and sharing
 * Dependency Inversion: Depends on abstract formatters, not concrete data
 */
import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { formatRecordsForExcel, generateExportFilename } from '../utils/formatters';

/**
 * Generate an Excel file from prayer records
 * ACID-like: Either full file is created or operation fails (Atomicity)
 */
export const generateExcelFile = async (records, dateKeys, periodLabel) => {
  try {
    // 1. Format data (Consistency - data is validated/formatted before writing)
    const excelData = formatRecordsForExcel(records, dateKeys);

    // 2. Create workbook
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(excelData);

    // 3. Set column widths
    worksheet['!cols'] = [
      { wch: 12 }, // Date
      { wch: 8 },  // Day
      { wch: 10 }, // Fajr
      { wch: 10 }, // Dhuhr
      { wch: 10 }, // Asr
      { wch: 10 }, // Maghrib
      { wch: 10 }, // Isha
      { wch: 14 }, // Total Prayed
      { wch: 14 }, // Total Missed
      { wch: 14 }, // Completion %
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Prayer Records');

    // 4. Generate binary data (Isolation - file generation is isolated)
    const wbout = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });

    // 5. Write to file system (Durability - file is persisted)
    const filename = generateExportFilename(periodLabel);
    const filePath = `${FileSystem.documentDirectory}${filename}`;

    await FileSystem.writeAsStringAsync(filePath, wbout, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return { success: true, filePath, filename };
  } catch (error) {
    console.error('Error generating Excel file:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Share the generated Excel file
 */
export const shareExcelFile = async (filePath) => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      return { success: false, error: 'Sharing is not available on this device' };
    }

    await Sharing.shareAsync(filePath, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Export Prayer Records',
    });

    return { success: true };
  } catch (error) {
    console.error('Error sharing file:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Combined: Generate and share
 */
export const exportAndShare = async (records, dateKeys, periodLabel) => {
  const result = await generateExcelFile(records, dateKeys, periodLabel);
  if (!result.success) return result;

  return shareExcelFile(result.filePath);
};
