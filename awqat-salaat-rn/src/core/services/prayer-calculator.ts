import {
  Coordinates,
  CalculationMethod as AdhanMethod,
  CalculationParameters,
  PrayerTimes as AdhanPrayerTimes,
  Madhab,
  Prayer as AdhanPrayer,
  SunnahTimes,
} from 'adhan';
import {
  Prayer,
  PrayerTimesData,
  MonthlyPrayerTimes,
  PRAYER_ORDER,
} from '../models/prayer-times';
import {
  CalculationMethodDef,
  CalculationMethodParameterType,
  getMethodById,
} from '../models/calculation-method';
import {School} from '../models/settings';

function methodDefToAdhanParams(method: CalculationMethodDef): CalculationParameters {
  const builtinMap: Record<string, () => CalculationParameters> = {
    MWL: () => AdhanMethod.MuslimWorldLeague(),
    ISNA: () => AdhanMethod.NorthAmerica(),
    EGYPT: () => AdhanMethod.Egyptian(),
    MAKKAH: () => AdhanMethod.UmmAlQura(),
    KARACHI: () => AdhanMethod.Karachi(),
    DUBAI: () => AdhanMethod.Dubai(),
    QATAR: () => AdhanMethod.Qatar(),
    KUWAIT: () => AdhanMethod.Kuwait(),
    TURKEY: () => AdhanMethod.Turkey(),
    SINGAPORE: () => AdhanMethod.Singapore(),
  };

  if (builtinMap[method.id]) {
    return builtinMap[method.id]();
  }

  const params = AdhanMethod.Other();
  params.fajrAngle = method.fajr.value;

  if (method.isha.type === CalculationMethodParameterType.FixedMinutes) {
    params.ishaAngle = 0;
    params.ishaInterval = method.isha.value;
  } else {
    params.ishaAngle = method.isha.value;
  }

  if (method.maghrib.type === CalculationMethodParameterType.FixedMinutes && method.maghrib.value > 0) {
    params.adjustments = {
      ...params.adjustments,
      maghrib: method.maghrib.value,
    };
  } else if (method.maghrib.type === CalculationMethodParameterType.Angle && method.maghrib.value > 0) {
    params.adjustments = {
      ...params.adjustments,
      maghrib: 0,
    };
  }

  return params;
}

export interface CalculatePrayerTimesOptions {
  latitude: number;
  longitude: number;
  date: Date;
  methodId: string;
  school: School;
  adjustments?: Partial<Record<Prayer, number>>;
}

export function calculatePrayerTimes(options: CalculatePrayerTimesOptions): PrayerTimesData {
  const {latitude, longitude, date, methodId, school, adjustments} = options;

  const method = getMethodById(methodId);
  if (!method) {
    throw new Error(`Unknown calculation method: ${methodId}`);
  }

  const coordinates = new Coordinates(latitude, longitude);
  const params = methodDefToAdhanParams(method);
  params.madhab = school === School.Hanafi ? Madhab.Hanafi : Madhab.Shafi;

  if (adjustments) {
    params.adjustments = {
      fajr: adjustments[Prayer.Fajr] ?? 0,
      sunrise: adjustments[Prayer.Shuruq] ?? 0,
      dhuhr: adjustments[Prayer.Dhuhr] ?? 0,
      asr: adjustments[Prayer.Asr] ?? 0,
      maghrib: adjustments[Prayer.Maghrib] ?? 0,
      isha: adjustments[Prayer.Isha] ?? 0,
    };
  }

  const prayerTimes = new AdhanPrayerTimes(coordinates, date, params);

  return {
    [Prayer.Fajr]: prayerTimes.fajr,
    [Prayer.Shuruq]: prayerTimes.sunrise,
    [Prayer.Dhuhr]: prayerTimes.dhuhr,
    [Prayer.Asr]: prayerTimes.asr,
    [Prayer.Maghrib]: prayerTimes.maghrib,
    [Prayer.Isha]: prayerTimes.isha,
  };
}

export function calculateMonthlyPrayerTimes(
  options: Omit<CalculatePrayerTimesOptions, 'date'> & {year: number; month: number},
): MonthlyPrayerTimes {
  const {year, month, ...rest} = options;
  const result: MonthlyPrayerTimes = {};

  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day);
    const key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    result[key] = calculatePrayerTimes({...rest, date});
  }

  return result;
}

export function getNextPrayer(times: PrayerTimesData, now: Date): Prayer | null {
  for (const prayer of PRAYER_ORDER) {
    if (times[prayer] > now) {
      return prayer;
    }
  }
  return null;
}

export function getCurrentPrayer(times: PrayerTimesData, now: Date): Prayer | null {
  let current: Prayer | null = null;
  for (const prayer of PRAYER_ORDER) {
    if (times[prayer] <= now) {
      current = prayer;
    } else {
      break;
    }
  }
  return current;
}

export function getTimeUntil(target: Date, now: Date): {hours: number; minutes: number; seconds: number; totalSeconds: number} {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {hours, minutes, seconds, totalSeconds};
}

export function getSunnahTimes(times: PrayerTimesData): {lastThirdOfNight: Date; middleOfNight: Date} | null {
  try {
    const coordinates = new Coordinates(0, 0);
    const params = AdhanMethod.MuslimWorldLeague();
    const adhanTimes = new AdhanPrayerTimes(coordinates, new Date(), params);
    Object.assign(adhanTimes, {
      fajr: times[Prayer.Fajr],
      sunrise: times[Prayer.Shuruq],
      dhuhr: times[Prayer.Dhuhr],
      asr: times[Prayer.Asr],
      maghrib: times[Prayer.Maghrib],
      isha: times[Prayer.Isha],
    });
    const sunnah = new SunnahTimes(adhanTimes);
    return {
      lastThirdOfNight: sunnah.lastThirdOfTheNight,
      middleOfNight: sunnah.middleOfTheNight,
    };
  } catch {
    return null;
  }
}
