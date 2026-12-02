export enum School {
  Standard = 'standard',
  Hanafi = 'hanafi',
}

export enum PrayerTimesService {
  Local = 'local',
  AlAdhan = 'aladhan',
  SalahHour = 'salahHour',
  Csv = 'csv',
}

export enum LocationDetectionMode {
  ByCountryCode = 'byCountryCode',
  ByCoordinates = 'byCoordinates',
  ByQuery = 'byQuery',
}

export enum AdhanSound {
  None = 'none',
  NasserAlQatami = 'nasserAlQatami',
  NasserAlQatamiFajr = 'nasserAlQatamiFajr',
  AbdulMajeedAlSuraihi = 'abdulMajeedAlSuraihi',
  Custom = 'custom',
}

export enum ThemeMode {
  Auto = 'auto',
  Dark = 'dark',
  Light = 'light',
}

export enum ThemeAccent {
  Gold = 'gold',
  Blue = 'blue',
  Green = 'green',
  Red = 'red',
  Yellow = 'yellow',
  Teal = 'teal',
  Orange = 'orange',
  Purple = 'purple',
  Pink = 'pink',
}

export enum TimeFormat {
  Auto = 'auto',
  TwelveHour = '12h',
  TwentyFourHour = '24h',
}

export enum HijriCalendar {
  UmmAlQura = 'ummAlQura',
  Tabular = 'tabular',
}

export interface Location {
  country: string;
  countryCode: string;
  state?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

export interface PrayerConfig {
  visible: boolean;
  adjustmentMinutes: number;
  reminderOffsetMinutes: number;
  elapsedMinutes: number;
  useGlobal: boolean;
}

export interface AppSettings {
  service: PrayerTimesService;
  calculationMethodId: string;
  school: School;
  locationMode: LocationDetectionMode;
  location: Location;
  language: string;
  themeMode: ThemeMode;
  themeAccent: ThemeAccent;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  compactMode: boolean;
  hijriCalendar: HijriCalendar;
  hijriAdjustment: number;
  adhanSound: AdhanSound;
  adhanSoundFajr: AdhanSound;
  customAdhanFile?: string;
  customAdhanFileFajr?: string;
  notificationSound: boolean;
  repeatNotificationSound: boolean;
  showAyah: boolean;
  showGregorianDate: boolean;
  reminderNotificationToast: boolean;
  prayerTimeNotificationToast: boolean;
  globalAdjustmentMinutes: number;
  globalReminderOffsetMinutes: number;
  globalElapsedMinutes: number;
  prayerConfigs: Record<string, PrayerConfig>;
}

export const DEFAULT_PRAYER_CONFIG: PrayerConfig = {
  visible: true,
  adjustmentMinutes: 0,
  reminderOffsetMinutes: 15,
  elapsedMinutes: 30,
  useGlobal: true,
};

export const DEFAULT_SETTINGS: AppSettings = {
  service: PrayerTimesService.Local,
  calculationMethodId: 'MWL',
  school: School.Standard,
  locationMode: LocationDetectionMode.ByCoordinates,
  location: {
    country: '',
    countryCode: '',
    latitude: undefined,
    longitude: undefined,
  },
  language: 'en',
  themeMode: ThemeMode.Auto,
  themeAccent: ThemeAccent.Gold,
  timeFormat: TimeFormat.Auto,
  showSeconds: false,
  compactMode: false,
  hijriCalendar: HijriCalendar.UmmAlQura,
  hijriAdjustment: 0,
  adhanSound: AdhanSound.NasserAlQatami,
  adhanSoundFajr: AdhanSound.NasserAlQatamiFajr,
  customAdhanFile: undefined,
  customAdhanFileFajr: undefined,
  notificationSound: true,
  repeatNotificationSound: false,
  showAyah: true,
  showGregorianDate: true,
  reminderNotificationToast: true,
  prayerTimeNotificationToast: true,
  globalAdjustmentMinutes: 0,
  globalReminderOffsetMinutes: 15,
  globalElapsedMinutes: 30,
  prayerConfigs: {},
};
