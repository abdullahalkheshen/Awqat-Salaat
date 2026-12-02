import {Prayer, PrayerTimesData, MonthlyPrayerTimes} from '../models/prayer-times';

export interface CsvImportOptions {
  content: string;
  hasHeader: boolean;
  hasDateColumn: boolean;
  dateColumnIndex?: number;
  dayColumnIndex?: number;
  monthColumnIndex?: number;
  fajrColumnIndex: number;
  shuruqColumnIndex: number;
  dhuhrColumnIndex: number;
  asrColumnIndex: number;
  maghribColumnIndex: number;
  ishaColumnIndex: number;
  year: number;
  month: number;
}

function parseTimeFromCsv(timeStr: string, date: Date): Date {
  const cleaned = timeStr.trim();
  const parts = cleaned.split(':');
  const hours = Number(parts[0]);
  const minutes = Number(parts[1] ?? '0');
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

export function importFromCsv(options: CsvImportOptions): MonthlyPrayerTimes {
  const lines = options.content
    .split(/\r?\n/)
    .filter(line => line.trim().length > 0);

  const startIndex = options.hasHeader ? 1 : 0;
  const result: MonthlyPrayerTimes = {};

  for (let i = startIndex; i < lines.length; i++) {
    const columns = lines[i].split(',').map(c => c.trim());

    let date: Date;
    if (options.hasDateColumn && options.dateColumnIndex !== undefined) {
      date = new Date(columns[options.dateColumnIndex]);
    } else if (options.dayColumnIndex !== undefined) {
      const day = Number(columns[options.dayColumnIndex]);
      const month = options.monthColumnIndex !== undefined
        ? Number(columns[options.monthColumnIndex]) - 1
        : options.month - 1;
      date = new Date(options.year, month, day);
    } else {
      const dayOfMonth = i - startIndex + 1;
      date = new Date(options.year, options.month - 1, dayOfMonth);
    }

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    const times: PrayerTimesData = {
      [Prayer.Fajr]: parseTimeFromCsv(columns[options.fajrColumnIndex], date),
      [Prayer.Shuruq]: parseTimeFromCsv(columns[options.shuruqColumnIndex], date),
      [Prayer.Dhuhr]: parseTimeFromCsv(columns[options.dhuhrColumnIndex], date),
      [Prayer.Asr]: parseTimeFromCsv(columns[options.asrColumnIndex], date),
      [Prayer.Maghrib]: parseTimeFromCsv(columns[options.maghribColumnIndex], date),
      [Prayer.Isha]: parseTimeFromCsv(columns[options.ishaColumnIndex], date),
    };

    result[key] = times;
  }

  return result;
}
