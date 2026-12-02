import {Prayer, PrayerTimesData, MonthlyPrayerTimes} from '../models/prayer-times';
import {School} from '../models/settings';
import {
  CalculationMethodDef,
  CalculationMethodParameterType,
  getMethodById,
} from '../models/calculation-method';

const BASE_URL = 'https://www.salahhour.com/api/prayer_times';
const USER_AGENT = 'Awqat Salaat';

function getSalahHourMethodId(method: CalculationMethodDef): number {
  const mapping: Record<string, number> = {
    MWL: 3,
    ISNA: 2,
    EGYPT: 5,
    MAKKAH: 4,
    KARACHI: 1,
  };
  return mapping[method.id] ?? 6;
}

function parseTimeString(timeStr: string, date: Date): Date {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

function mapResultToData(
  results: Record<string, string>,
  date: Date,
): PrayerTimesData {
  return {
    [Prayer.Fajr]: parseTimeString(results.Fajr, date),
    [Prayer.Shuruq]: parseTimeString(results.Duha ?? results.Shuruq, date),
    [Prayer.Dhuhr]: parseTimeString(results.Dhuhr, date),
    [Prayer.Asr]: parseTimeString(results.Asr, date),
    [Prayer.Maghrib]: parseTimeString(results.Maghrib, date),
    [Prayer.Isha]: parseTimeString(results.Isha, date),
  };
}

export interface SalahHourRequestOptions {
  methodId: string;
  school: School;
  date: Date;
  entireMonth?: boolean;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  country?: string;
  zipcode?: string;
}

export async function fetchFromSalahHour(
  options: SalahHourRequestOptions,
): Promise<PrayerTimesData> {
  const method = getMethodById(options.methodId);
  if (!method) {
    throw new Error(`Unknown method: ${options.methodId}`);
  }

  const methodId = getSalahHourMethodId(method);
  const juristic = options.school === School.Hanafi ? 1 : 0;
  const dateStr = formatDate(options.date);

  const params = new URLSearchParams({
    show_entire_month: '0',
    date: dateStr,
    time_format: '0',
    juristic: String(juristic),
    method: String(methodId),
  });

  if (options.latitude !== undefined && options.longitude !== undefined) {
    params.set('latitude', String(options.latitude));
    params.set('longitude', String(options.longitude));
    if (options.timezone) {
      params.set('timezone', options.timezone);
    }
  } else if (options.country) {
    params.set('country', options.country);
    if (options.zipcode) {
      params.set('zipcode', options.zipcode);
    }
  }

  if (methodId === 6) {
    params.set('fajr_rule', String(method.fajr.value));
    if (method.isha.type === CalculationMethodParameterType.FixedMinutes) {
      params.set('isha_rule', String(method.isha.value));
      params.set('isha_rule_type', '1');
    } else {
      params.set('isha_rule', String(method.isha.value));
      params.set('isha_rule_type', '0');
    }
  }

  const url = `${BASE_URL}?${params.toString()}`;
  const response = await fetch(url, {
    headers: {'User-Agent': USER_AGENT},
  });

  if (!response.ok) {
    throw new Error(`SalahHour API error: ${response.status}`);
  }

  const json = await response.json();
  if (!json.success) {
    throw new Error(`SalahHour API error: ${json.message}`);
  }

  return mapResultToData(json.results, options.date);
}

export async function fetchMonthlyFromSalahHour(
  options: SalahHourRequestOptions,
): Promise<MonthlyPrayerTimes> {
  const method = getMethodById(options.methodId);
  if (!method) {
    throw new Error(`Unknown method: ${options.methodId}`);
  }

  const methodId = getSalahHourMethodId(method);
  const juristic = options.school === School.Hanafi ? 1 : 0;
  const dateStr = formatDate(options.date);

  const params = new URLSearchParams({
    show_entire_month: '1',
    date: dateStr,
    time_format: '0',
    juristic: String(juristic),
    method: String(methodId),
  });

  if (options.latitude !== undefined && options.longitude !== undefined) {
    params.set('latitude', String(options.latitude));
    params.set('longitude', String(options.longitude));
    if (options.timezone) {
      params.set('timezone', options.timezone);
    }
  } else if (options.country) {
    params.set('country', options.country);
    if (options.zipcode) {
      params.set('zipcode', options.zipcode);
    }
  }

  if (methodId === 6) {
    params.set('fajr_rule', String(method.fajr.value));
    if (method.isha.type === CalculationMethodParameterType.FixedMinutes) {
      params.set('isha_rule', String(method.isha.value));
      params.set('isha_rule_type', '1');
    } else {
      params.set('isha_rule', String(method.isha.value));
      params.set('isha_rule_type', '0');
    }
  }

  const url = `${BASE_URL}?${params.toString()}`;
  const response = await fetch(url, {
    headers: {'User-Agent': USER_AGENT},
  });

  if (!response.ok) {
    throw new Error(`SalahHour API error: ${response.status}`);
  }

  const json = await response.json();
  if (!json.success) {
    throw new Error(`SalahHour API error: ${json.message}`);
  }

  const results: Record<string, Record<string, string>> = json.results;
  const monthly: MonthlyPrayerTimes = {};

  for (const [dateKey, times] of Object.entries(results)) {
    const date = new Date(dateKey);
    const key = formatDate(date);
    monthly[key] = mapResultToData(times, date);
  }

  return monthly;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
