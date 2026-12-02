export enum Prayer {
  Fajr = 'fajr',
  Shuruq = 'shuruq',
  Dhuhr = 'dhuhr',
  Asr = 'asr',
  Maghrib = 'maghrib',
  Isha = 'isha',
}

export const PRAYER_ORDER: Prayer[] = [
  Prayer.Fajr,
  Prayer.Shuruq,
  Prayer.Dhuhr,
  Prayer.Asr,
  Prayer.Maghrib,
  Prayer.Isha,
];

export interface PrayerTimesData {
  [Prayer.Fajr]: Date;
  [Prayer.Shuruq]: Date;
  [Prayer.Dhuhr]: Date;
  [Prayer.Asr]: Date;
  [Prayer.Maghrib]: Date;
  [Prayer.Isha]: Date;
}

export interface MonthlyPrayerTimes {
  [dateKey: string]: PrayerTimesData;
}

export enum PrayerTimeState {
  Coming = 'coming',
  Next = 'next',
  Near = 'near',
  Entered = 'entered',
  EnteredRecently = 'enteredRecently',
  Passed = 'passed',
}
