import {create} from 'zustand';
import {
  Prayer,
  PrayerTimesData,
  MonthlyPrayerTimes,
  PrayerTimeState,
  PRAYER_ORDER,
} from '../models/prayer-times';
import {
  calculatePrayerTimes,
  getNextPrayer,
  getCurrentPrayer,
  getTimeUntil,
} from '../services/prayer-calculator';
import {fetchMonthlyFromAlAdhan} from '../services/aladhan-client';
import {fetchFromSalahHour} from '../services/salah-hour-client';
import {PrayerTimesService} from '../models/settings';
import {useSettingsStore} from './settings-store';

interface PrayerStateItem {
  prayer: Prayer;
  time: Date;
  state: PrayerTimeState;
}

interface PrayerStoreState {
  todayTimes: PrayerTimesData | null;
  monthlyTimes: MonthlyPrayerTimes;
  nextPrayer: Prayer | null;
  currentPrayer: Prayer | null;
  countdown: {hours: number; minutes: number; seconds: number} | null;
  prayerStates: PrayerStateItem[];
  isLoading: boolean;
  error: string | null;
  lastFetchDate: string | null;

  fetchTodayTimes: () => Promise<void>;
  fetchMonthlyTimes: (year: number, month: number) => Promise<void>;
  tick: () => void;
  reset: () => void;
}

function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function computePrayerStates(
  times: PrayerTimesData,
  now: Date,
  reminderOffset: number,
  elapsedMinutes: number,
): PrayerStateItem[] {
  return PRAYER_ORDER.map(prayer => {
    const time = times[prayer];
    const diff = time.getTime() - now.getTime();
    const diffMinutes = diff / 60000;

    let state: PrayerTimeState;
    if (diffMinutes > reminderOffset) {
      state = PrayerTimeState.Coming;
    } else if (diffMinutes > 0) {
      state = PrayerTimeState.Near;
    } else if (diffMinutes > -elapsedMinutes) {
      state = PrayerTimeState.Entered;
    } else {
      state = PrayerTimeState.Passed;
    }

    return {prayer, time, state};
  });
}

export const usePrayerStore = create<PrayerStoreState>((set, get) => ({
  todayTimes: null,
  monthlyTimes: {},
  nextPrayer: null,
  currentPrayer: null,
  countdown: null,
  prayerStates: [],
  isLoading: false,
  error: null,
  lastFetchDate: null,

  fetchTodayTimes: async () => {
    const settings = useSettingsStore.getState();
    const {latitude, longitude} = settings.location;

    if (
      settings.service === PrayerTimesService.Local &&
      latitude !== undefined &&
      longitude !== undefined
    ) {
      set({isLoading: true, error: null});
      try {
        const today = new Date();
        const times = calculatePrayerTimes({
          latitude,
          longitude,
          date: today,
          methodId: settings.calculationMethodId,
          school: settings.school,
        });
        set({
          todayTimes: times,
          isLoading: false,
          lastFetchDate: getDateKey(today),
        });
        get().tick();
      } catch (e: any) {
        set({error: e.message, isLoading: false});
      }
      return;
    }

    if (settings.service === PrayerTimesService.AlAdhan) {
      set({isLoading: true, error: null});
      try {
        const today = new Date();
        const monthly = await fetchMonthlyFromAlAdhan({
          methodId: settings.calculationMethodId,
          school: settings.school,
          year: today.getFullYear(),
          month: today.getMonth() + 1,
          latitude,
          longitude,
          country: settings.location.countryCode,
          city: settings.location.city,
        });
        const todayKey = getDateKey(today);
        set({
          todayTimes: monthly[todayKey] ?? null,
          monthlyTimes: monthly,
          isLoading: false,
          lastFetchDate: todayKey,
        });
        get().tick();
      } catch (e: any) {
        set({error: e.message, isLoading: false});
      }
      return;
    }

    if (settings.service === PrayerTimesService.SalahHour) {
      set({isLoading: true, error: null});
      try {
        const today = new Date();
        const times = await fetchFromSalahHour({
          methodId: settings.calculationMethodId,
          school: settings.school,
          date: today,
          latitude,
          longitude,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          country: settings.location.countryCode,
        });
        set({
          todayTimes: times,
          isLoading: false,
          lastFetchDate: getDateKey(today),
        });
        get().tick();
      } catch (e: any) {
        set({error: e.message, isLoading: false});
      }
      return;
    }
  },

  fetchMonthlyTimes: async (year: number, month: number) => {
    const settings = useSettingsStore.getState();
    const {latitude, longitude} = settings.location;

    set({isLoading: true, error: null});
    try {
      let monthly: MonthlyPrayerTimes;

      if (
        settings.service === PrayerTimesService.Local &&
        latitude !== undefined &&
        longitude !== undefined
      ) {
        const {calculateMonthlyPrayerTimes} = await import('../services/prayer-calculator');
        monthly = calculateMonthlyPrayerTimes({
          latitude,
          longitude,
          methodId: settings.calculationMethodId,
          school: settings.school,
          year,
          month,
        });
      } else {
        monthly = await fetchMonthlyFromAlAdhan({
          methodId: settings.calculationMethodId,
          school: settings.school,
          year,
          month,
          latitude,
          longitude,
          country: settings.location.countryCode,
          city: settings.location.city,
        });
      }

      set(state => ({
        monthlyTimes: {...state.monthlyTimes, ...monthly},
        isLoading: false,
      }));
    } catch (e: any) {
      set({error: e.message, isLoading: false});
    }
  },

  tick: () => {
    const {todayTimes} = get();
    if (!todayTimes) return;

    const now = new Date();
    const next = getNextPrayer(todayTimes, now);
    const current = getCurrentPrayer(todayTimes, now);
    const settings = useSettingsStore.getState();

    const countdown = next
      ? getTimeUntil(todayTimes[next], now)
      : null;

    const prayerStates = computePrayerStates(
      todayTimes,
      now,
      settings.globalReminderOffsetMinutes,
      settings.globalElapsedMinutes,
    );

    set({
      nextPrayer: next,
      currentPrayer: current,
      countdown: countdown ? {hours: countdown.hours, minutes: countdown.minutes, seconds: countdown.seconds} : null,
      prayerStates,
    });
  },

  reset: () =>
    set({
      todayTimes: null,
      monthlyTimes: {},
      nextPrayer: null,
      currentPrayer: null,
      countdown: null,
      prayerStates: [],
      isLoading: false,
      error: null,
      lastFetchDate: null,
    }),
}));
