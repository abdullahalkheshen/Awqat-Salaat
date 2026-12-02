import {Prayer, PrayerTimesData, MonthlyPrayerTimes} from '../models/prayer-times';
import {School} from '../models/settings';
import {
  CalculationMethodDef,
  CalculationMethodParameterType,
  getMethodById,
} from '../models/calculation-method';

const BASE_URL = 'https://api.aladhan.com/v1';

interface AlAdhanTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  [key: string]: string;
}

interface AlAdhanDate {
  readable: string;
  timestamp: string;
  hijri: {
    date: string;
    day: string;
    month: {number: number; en: string; ar: string};
    year: string;
  };
  gregorian: {
    date: string;
    day: string;
    month: {number: number; en: string};
    year: string;
  };
}

interface AlAdhanDayData {
  timings: AlAdhanTimings;
  date: AlAdhanDate;
  meta: {
    method: {id: number; name: string};
    school: string;
    timezone: string;
  };
}

interface AlAdhanResponse {
  code: number;
  status: string;
  data: AlAdhanDayData[];
}

function getAlAdhanMethodId(method: CalculationMethodDef): number {
  const mapping: Record<string, number> = {
    MWL: 3,
    ISNA: 2,
    EGYPT: 5,
    MAKKAH: 4,
    KARACHI: 1,
    FRANCE: 12,
    GULF: 8,
    KUWAIT: 9,
    QATAR: 10,
    SINGAPORE: 11,
    TURKEY: 13,
    DUBAI: 16,
    MOROCCO: 22,
    JORDAN: 23,
    TUNISIA: 24,
  };

  return mapping[method.id] ?? 99;
}

function buildMethodSettings(method: CalculationMethodDef): string | undefined {
  const mapping: Record<string, number> = {
    MWL: 3,
    ISNA: 2,
    EGYPT: 5,
    MAKKAH: 4,
    KARACHI: 1,
    FRANCE: 12,
    GULF: 8,
    KUWAIT: 9,
    QATAR: 10,
    SINGAPORE: 11,
    TURKEY: 13,
    DUBAI: 16,
    MOROCCO: 22,
    JORDAN: 23,
    TUNISIA: 24,
  };

  if (mapping[method.id] !== undefined) {
    return undefined;
  }

  const fajrStr = String(method.fajr.value);
  const maghribStr =
    method.maghrib.type === CalculationMethodParameterType.FixedMinutes
      ? `${method.maghrib.value} min`
      : method.maghrib.value > 0
        ? String(method.maghrib.value)
        : 'null';
  const ishaStr =
    method.isha.type === CalculationMethodParameterType.FixedMinutes
      ? `${method.isha.value} min`
      : String(method.isha.value);

  return `${fajrStr},${maghribStr},${ishaStr}`;
}

function parseTimeString(timeStr: string, date: Date): Date {
  const cleaned = timeStr.split(' ')[0];
  const [hours, minutes] = cleaned.split(':').map(Number);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

function mapTimingsToData(timings: AlAdhanTimings, date: Date): PrayerTimesData {
  return {
    [Prayer.Fajr]: parseTimeString(timings.Fajr, date),
    [Prayer.Shuruq]: parseTimeString(timings.Sunrise, date),
    [Prayer.Dhuhr]: parseTimeString(timings.Dhuhr, date),
    [Prayer.Asr]: parseTimeString(timings.Asr, date),
    [Prayer.Maghrib]: parseTimeString(timings.Maghrib, date),
    [Prayer.Isha]: parseTimeString(timings.Isha, date),
  };
}

export interface AlAdhanRequestOptions {
  methodId: string;
  school: School;
  year: number;
  month: number;
  latitude?: number;
  longitude?: number;
  country?: string;
  city?: string;
}

export async function fetchMonthlyFromAlAdhan(
  options: AlAdhanRequestOptions,
): Promise<MonthlyPrayerTimes> {
  const method = getMethodById(options.methodId);
  if (!method) {
    throw new Error(`Unknown method: ${options.methodId}`);
  }

  const alAdhanMethodId = getAlAdhanMethodId(method);
  const schoolParam = options.school === School.Hanafi ? 1 : 0;

  let url: string;
  if (options.latitude !== undefined && options.longitude !== undefined) {
    url = `${BASE_URL}/calendar/${options.year}/${options.month}?latitude=${options.latitude}&longitude=${options.longitude}&method=${alAdhanMethodId}&school=${schoolParam}`;
  } else {
    url = `${BASE_URL}/calendarByCity/${options.year}/${options.month}?country=${options.country}&city=${encodeURIComponent(options.city ?? '')}&method=${alAdhanMethodId}&school=${schoolParam}`;
  }

  const methodSettings = buildMethodSettings(method);
  if (methodSettings) {
    url += `&methodSettings=${encodeURIComponent(methodSettings)}`;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`AlAdhan API error: ${response.status} ${response.statusText}`);
  }

  const json: AlAdhanResponse = await response.json();
  if (json.code !== 200) {
    throw new Error(`AlAdhan API returned code ${json.code}: ${json.status}`);
  }

  const result: MonthlyPrayerTimes = {};
  for (const dayData of json.data) {
    const greg = dayData.date.gregorian;
    const dateKey = `${greg.year}-${String(greg.month.number).padStart(2, '0')}-${String(Number(greg.day)).padStart(2, '0')}`;
    const date = new Date(Number(greg.year), greg.month.number - 1, Number(greg.day));
    result[dateKey] = mapTimingsToData(dayData.timings, date);
  }

  return result;
}
