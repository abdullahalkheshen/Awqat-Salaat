import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import {mmkvStorage} from './storage';
import {AppSettings, DEFAULT_SETTINGS, PrayerConfig, DEFAULT_PRAYER_CONFIG} from '../models/settings';

interface SettingsState extends AppSettings {
  setService: (service: AppSettings['service']) => void;
  setMethodId: (id: string) => void;
  setSchool: (school: AppSettings['school']) => void;
  setLocationMode: (mode: AppSettings['locationMode']) => void;
  setLocation: (location: AppSettings['location']) => void;
  setLanguage: (language: string) => void;
  setThemeMode: (mode: AppSettings['themeMode']) => void;
  setThemeAccent: (accent: AppSettings['themeAccent']) => void;
  setTimeFormat: (format: AppSettings['timeFormat']) => void;
  setShowSeconds: (show: boolean) => void;
  setCompactMode: (compact: boolean) => void;
  setHijriCalendar: (calendar: AppSettings['hijriCalendar']) => void;
  setHijriAdjustment: (adjustment: number) => void;
  setAdhanSound: (sound: AppSettings['adhanSound']) => void;
  setAdhanSoundFajr: (sound: AppSettings['adhanSoundFajr']) => void;
  setCustomAdhanFile: (file: string | undefined) => void;
  setCustomAdhanFileFajr: (file: string | undefined) => void;
  setNotificationSound: (enabled: boolean) => void;
  setRepeatNotificationSound: (repeat: boolean) => void;
  setShowAyah: (show: boolean) => void;
  setShowGregorianDate: (show: boolean) => void;
  setReminderNotificationToast: (enabled: boolean) => void;
  setPrayerTimeNotificationToast: (enabled: boolean) => void;
  setGlobalAdjustmentMinutes: (minutes: number) => void;
  setGlobalReminderOffsetMinutes: (minutes: number) => void;
  setGlobalElapsedMinutes: (minutes: number) => void;
  setPrayerConfig: (prayer: string, config: Partial<PrayerConfig>) => void;
  getPrayerConfig: (prayer: string) => PrayerConfig;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SETTINGS,

      setService: service => set({service}),
      setMethodId: calculationMethodId => set({calculationMethodId}),
      setSchool: school => set({school}),
      setLocationMode: locationMode => set({locationMode}),
      setLocation: location => set({location}),
      setLanguage: language => set({language}),
      setThemeMode: themeMode => set({themeMode}),
      setThemeAccent: themeAccent => set({themeAccent}),
      setTimeFormat: timeFormat => set({timeFormat}),
      setShowSeconds: showSeconds => set({showSeconds}),
      setCompactMode: compactMode => set({compactMode}),
      setHijriCalendar: hijriCalendar => set({hijriCalendar}),
      setHijriAdjustment: hijriAdjustment => set({hijriAdjustment}),
      setAdhanSound: adhanSound => set({adhanSound}),
      setAdhanSoundFajr: adhanSoundFajr => set({adhanSoundFajr}),
      setCustomAdhanFile: customAdhanFile => set({customAdhanFile}),
      setCustomAdhanFileFajr: customAdhanFileFajr => set({customAdhanFileFajr}),
      setNotificationSound: notificationSound => set({notificationSound}),
      setRepeatNotificationSound: repeatNotificationSound => set({repeatNotificationSound}),
      setShowAyah: showAyah => set({showAyah}),
      setShowGregorianDate: showGregorianDate => set({showGregorianDate}),
      setReminderNotificationToast: reminderNotificationToast => set({reminderNotificationToast}),
      setPrayerTimeNotificationToast: prayerTimeNotificationToast => set({prayerTimeNotificationToast}),
      setGlobalAdjustmentMinutes: globalAdjustmentMinutes => set({globalAdjustmentMinutes}),
      setGlobalReminderOffsetMinutes: globalReminderOffsetMinutes => set({globalReminderOffsetMinutes}),
      setGlobalElapsedMinutes: globalElapsedMinutes => set({globalElapsedMinutes}),

      setPrayerConfig: (prayer, config) =>
        set(state => ({
          prayerConfigs: {
            ...state.prayerConfigs,
            [prayer]: {...(state.prayerConfigs[prayer] ?? DEFAULT_PRAYER_CONFIG), ...config},
          },
        })),

      getPrayerConfig: (prayer) => {
        const state = get();
        const config = state.prayerConfigs[prayer];
        if (!config || config.useGlobal) {
          return {
            ...DEFAULT_PRAYER_CONFIG,
            ...config,
            adjustmentMinutes: state.globalAdjustmentMinutes,
            reminderOffsetMinutes: state.globalReminderOffsetMinutes,
            elapsedMinutes: state.globalElapsedMinutes,
          };
        }
        return {...DEFAULT_PRAYER_CONFIG, ...config};
      },

      resetToDefaults: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
