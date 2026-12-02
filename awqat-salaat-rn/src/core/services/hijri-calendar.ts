/**
 * Hijri (Islamic) calendar utilities.
 * Provides conversion between Gregorian and Hijri dates using the Umm Al-Qura algorithm.
 */

interface HijriDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
  monthNameAr: string;
}

const HIJRI_MONTHS_EN = [
  'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
  'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', 'Shaban',
  'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah',
];

const HIJRI_MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر',
  'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان',
  'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

/**
 * Convert Gregorian date to Hijri date.
 * Uses an approximation algorithm. For production use,
 * consider fetching from AlAdhan API which returns Hijri dates.
 */
export function gregorianToHijri(date: Date, adjustment: number = 0): HijriDate {
  const adjustedDate = new Date(date.getTime() + adjustment * 86400000);

  const y = adjustedDate.getFullYear();
  const m = adjustedDate.getMonth();
  const d = adjustedDate.getDate();

  let jd = Math.floor((1461 * (y + 4800 + Math.floor((m - 13) / 12))) / 4) +
    Math.floor((367 * (m - 1 - 12 * Math.floor((m - 13) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 13) / 12)) / 100)) / 4) +
    d - 32075;

  jd = jd - 1948440 + 10632;
  const n = Math.floor((jd - 1) / 10631);
  jd = jd - 10631 * n + 354;

  const j = Math.floor((10985 - jd) / 5316) * Math.floor((50 * jd) / 17719) +
    Math.floor(jd / 5670) * Math.floor((43 * jd) / 15238);
  jd = jd - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;

  const hijriMonth = Math.floor((24 * jd) / 709);
  const hijriDay = jd - Math.floor((709 * hijriMonth) / 24);
  const hijriYear = 30 * n + j - 30;

  return {
    year: hijriYear,
    month: hijriMonth,
    day: hijriDay,
    monthName: HIJRI_MONTHS_EN[hijriMonth - 1] ?? '',
    monthNameAr: HIJRI_MONTHS_AR[hijriMonth - 1] ?? '',
  };
}

export function formatHijriDate(hijri: HijriDate, locale: string = 'en'): string {
  const monthName = locale === 'ar' ? hijri.monthNameAr : hijri.monthName;
  return `${hijri.day} ${monthName} ${hijri.year}`;
}

export {HIJRI_MONTHS_EN, HIJRI_MONTHS_AR};
export type {HijriDate};
