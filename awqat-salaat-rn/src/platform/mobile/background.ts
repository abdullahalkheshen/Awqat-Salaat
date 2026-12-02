import {AppState, AppStateStatus} from 'react-native';
import {usePrayerStore} from '../../core/state/prayer-store';
import {useSettingsStore} from '../../core/state/settings-store';
import {notificationService} from '../notifications';
import {Prayer} from '../../core/models/prayer-times';

/**
 * Background task manager for mobile platforms.
 * Handles:
 * - Scheduling notifications when app goes to background
 * - Refreshing prayer times when date changes
 * - Re-scheduling on app resume if needed
 */
class BackgroundTaskManager {
  private appStateSubscription: any = null;
  private lastScheduledDate: string | null = null;

  initialize() {
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  dispose() {
    this.appStateSubscription?.remove();
  }

  private handleAppStateChange = (nextState: AppStateStatus) => {
    if (nextState === 'background' || nextState === 'inactive') {
      this.scheduleNotifications();
    } else if (nextState === 'active') {
      this.onResume();
    }
  };

  private async scheduleNotifications() {
    const {todayTimes} = usePrayerStore.getState();
    if (!todayTimes) return;

    const settings = useSettingsStore.getState();
    const prayerNames: Record<Prayer, string> = {
      [Prayer.Fajr]: 'Fajr',
      [Prayer.Shuruq]: 'Shuruq',
      [Prayer.Dhuhr]: 'Dhuhr',
      [Prayer.Asr]: 'Asr',
      [Prayer.Maghrib]: 'Maghrib',
      [Prayer.Isha]: 'Isha',
    };

    await notificationService.scheduleNotificationsForDay(todayTimes as any, prayerNames);
    this.lastScheduledDate = new Date().toISOString().split('T')[0];
  }

  private async onResume() {
    const today = new Date().toISOString().split('T')[0];
    const {lastFetchDate, fetchTodayTimes, tick} = usePrayerStore.getState();

    if (lastFetchDate !== today) {
      await fetchTodayTimes();
    } else {
      tick();
    }
  }
}

export const backgroundTaskManager = new BackgroundTaskManager();
